"""Servicio RAG local: Ollama para embeddings/generación y ChromaDB para búsqueda."""

from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
from threading import Lock
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_ollama import ChatOllama, OllamaEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter


PROJECT_ROOT = Path(__file__).resolve().parents[2]
CORPUS_DIR = Path(os.getenv("RIGO_CORPUS_DIR", PROJECT_ROOT / "backend" / "data"))
CHROMA_DIR = Path(os.getenv("RIGO_CHROMA_DIR", PROJECT_ROOT / "backend" / "chroma_db"))
COLLECTION_NAME = "rigo_biblioteca_demo"
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
LLM_MODEL = os.getenv("OLLAMA_LLM_MODEL", "qwen2.5:1.5b")
EMBEDDING_MODEL = os.getenv("OLLAMA_EMBEDDING_MODEL", "nomic-embed-text")


class OllamaNotReadyError(RuntimeError):
    """Ollama no está disponible o faltan modelos requeridos."""


class NoRelevantDocumentError(RuntimeError):
    """Los filtros dejaron la consulta sin documentos recuperados."""


def _front_matter_document(path: Path, corpus_hash: str) -> Document:
    """Carga un fixture Markdown/TXT con front matter muy simple, sin PyYAML."""
    raw_text = path.read_text(encoding="utf-8")
    metadata: dict[str, Any] = {
        "source_file": path.name,
        "document_name": path.stem.replace("_", " ").title(),
        "corpus_hash": corpus_hash,
    }
    content = raw_text

    if raw_text.startswith("---"):
        parts = raw_text.split("---", 2)
        if len(parts) == 3:
            for line in parts[1].strip().splitlines():
                key, separator, value = line.partition(":")
                if separator and key.strip():
                    metadata[key.strip()] = value.strip()
            content = parts[2].strip()

    for numeric_key in ("year", "pasillo", "page"):
        if numeric_key in metadata:
            try:
                metadata[numeric_key] = int(metadata[numeric_key])
            except (TypeError, ValueError):
                raise ValueError(f"{path.name}: '{numeric_key}' debe ser un número entero.")

    required = ("id", "title", "author", "category", "year", "pasillo", "estante", "tag_code", "page")
    missing = [key for key in required if not metadata.get(key)]
    if missing:
        raise ValueError(f"{path.name}: faltan metadatos requeridos: {', '.join(missing)}")

    return Document(page_content=content, metadata=metadata)


class LocalRAGService:
    """Mantiene el índice local y responde una pregunta usando solo Ollama local."""

    def __init__(self) -> None:
        CHROMA_DIR.mkdir(parents=True, exist_ok=True)
        self.embeddings = OllamaEmbeddings(model=EMBEDDING_MODEL, base_url=OLLAMA_BASE_URL)
        self.llm = ChatOllama(
            model=LLM_MODEL,
            base_url=OLLAMA_BASE_URL,
            temperature=0,
            num_predict=320,
        )
        self.vector_store = self._new_vector_store()
        self._index_lock = Lock()

    def _new_vector_store(self) -> Chroma:
        return Chroma(
            collection_name=COLLECTION_NAME,
            embedding_function=self.embeddings,
            persist_directory=str(CHROMA_DIR),
        )

    @staticmethod
    def _corpus_hash() -> str:
        digest = hashlib.sha256()
        files = sorted([*CORPUS_DIR.glob("*.md"), *CORPUS_DIR.glob("*.txt")])
        if not files:
            raise FileNotFoundError(f"No se encontraron documentos .md o .txt en {CORPUS_DIR}")
        for file_path in files:
            digest.update(file_path.name.encode("utf-8"))
            digest.update(file_path.read_bytes())
        return digest.hexdigest()

    def _model_names(self) -> set[str]:
        request = Request(f"{OLLAMA_BASE_URL}/api/tags", headers={"Accept": "application/json"})
        try:
            with urlopen(request, timeout=4) as response:  # nosec B310: URL local configurable
                payload = json.load(response)
        except (HTTPError, URLError, OSError, json.JSONDecodeError) as error:
            raise OllamaNotReadyError(
                "No se puede conectar con Ollama en "
                f"{OLLAMA_BASE_URL}. Inícialo y ejecuta: "
                f"ollama pull {LLM_MODEL}; ollama pull {EMBEDDING_MODEL}"
            ) from error
        return {model.get("name", "") for model in payload.get("models", [])}

    def _check_ollama(self) -> None:
        installed_models = self._model_names()
        missing_models = [model for model in (LLM_MODEL, EMBEDDING_MODEL) if model not in installed_models]
        if missing_models:
            commands = "; ".join(f"ollama pull {model}" for model in missing_models)
            raise OllamaNotReadyError(f"Faltan modelos locales de Ollama: {', '.join(missing_models)}. Ejecuta: {commands}")

    def _index_is_current(self, corpus_hash: str) -> bool:
        try:
            stored = self.vector_store.get(limit=1, include=["metadatas"])
            metadatas = stored.get("metadatas", [])
            return bool(metadatas and metadatas[0].get("corpus_hash") == corpus_hash)
        except Exception:
            return False

    def _ensure_index(self) -> None:
        corpus_hash = self._corpus_hash()
        if self._index_is_current(corpus_hash):
            return

        with self._index_lock:
            if self._index_is_current(corpus_hash):
                return

            source_documents = [
                _front_matter_document(path, corpus_hash)
                for path in sorted([*CORPUS_DIR.glob("*.md"), *CORPUS_DIR.glob("*.txt")])
            ]
            splitter = RecursiveCharacterTextSplitter(chunk_size=700, chunk_overlap=120)
            chunks = splitter.split_documents(source_documents)
            if not chunks:
                raise RuntimeError("El corpus no produjo fragmentos para indexar.")

            try:
                self.vector_store.delete_collection()
            except Exception:
                # La primera ejecución todavía no tiene colección persistida.
                pass
            self.vector_store = self._new_vector_store()
            self.vector_store.add_documents(chunks)

    @staticmethod
    def _matches_filters(metadata: dict[str, Any], filters: dict[str, Any] | None) -> bool:
        if not filters:
            return True

        category = filters.get("category")
        if category and category != "Todas" and metadata.get("category") != category:
            return False

        pasillo = filters.get("pasillo")
        if pasillo and pasillo != "Todos":
            requested = "".join(char for char in str(pasillo) if char.isdigit())
            if requested and str(metadata.get("pasillo")) != requested:
                return False

        year = int(metadata.get("year", 0))
        year_start = filters.get("year_start")
        year_end = filters.get("year_end")
        if year_start is not None and year < year_start:
            return False
        if year_end is not None and year > year_end:
            return False
        return True

    @staticmethod
    def _source_payload(document: Document, score: float) -> dict[str, Any]:
        metadata = document.metadata
        return {
            "id": metadata["id"],
            "title": metadata["title"],
            "author": metadata["author"],
            "category": metadata["category"],
            "year": metadata["year"],
            "location": {
                "pasillo": metadata["pasillo"],
                "estante": metadata["estante"],
                "section": metadata.get("section", "Colección de demostración"),
                "tag_code": metadata["tag_code"],
            },
            "page": metadata["page"],
            "status": metadata.get("status", "available"),
            "return_time": metadata.get("return_time"),
            "excerpt": document.page_content.replace("\n", " ").strip()[:360],
            "score": round(float(score), 3),
        }

    @staticmethod
    def _context_for_prompt(sources: list[dict[str, Any]]) -> str:
        blocks = []
        for source in sources:
            location = source["location"]
            blocks.append(
                f"[FUENTE: {source['title']} | Autor: {source['author']} | "
                f"Ubicación: Pasillo {location['pasillo']}, {location['estante']} | Página: {source['page']}]\n"
                f"{source['excerpt']}"
            )
        return "\n\n".join(blocks)

    def answer(self, question: str, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        self._check_ollama()
        self._ensure_index()

        candidates = self.vector_store.similarity_search_with_relevance_scores(question, k=12)
        unique_sources: dict[str, dict[str, Any]] = {}
        for document, score in candidates:
            if not self._matches_filters(document.metadata, filters):
                continue
            source_id = str(document.metadata["id"])
            source = self._source_payload(document, score)
            current = unique_sources.get(source_id)
            if current is None or source["score"] > current["score"]:
                unique_sources[source_id] = source

        sources = sorted(unique_sources.values(), key=lambda item: item["score"], reverse=True)[:3]
        if not sources:
            raise NoRelevantDocumentError("No hay documentos que coincidan con los filtros seleccionados.")

        prompt = f"""Eres RIGO, el asistente de la Biblioteca de la Universidad Nacional de Arte Ignacio Merino de Piura.
Responde en español, con tono claro y breve. Usa exclusivamente el CONTEXTO recuperado.
No inventes títulos, horarios, disponibilidad ni ubicaciones. Si el contexto no responde algo, indícalo con honestidad.
Incluye al menos una cita literal con este formato: [Fuente: título].

CONTEXTO RECUPERADO:
{self._context_for_prompt(sources)}

PREGUNTA DEL USUARIO:
{question}
"""
        response = self.llm.invoke(prompt)
        answer_text = str(getattr(response, "content", response)).strip()
        if not answer_text:
            answer_text = "No pude generar una respuesta con el modelo local. Revisa que Ollama siga activo."

        citations = "\n".join(
            f"- [Fuente: {source['title']}] — Pasillo {source['location']['pasillo']}, {source['location']['estante']}, pág. {source['page']}"
            for source in sources
        )
        if "[Fuente:" not in answer_text:
            answer_text = f"{answer_text}\n\nFuentes consultadas:\n{citations}"

        return {
            "answer": answer_text,
            "sources": sources,
            "model": LLM_MODEL,
        }

    def status(self) -> dict[str, Any]:
        try:
            self._check_ollama()
            return {"status": "ready", "model": LLM_MODEL, "embedding_model": EMBEDDING_MODEL}
        except OllamaNotReadyError as error:
            return {"status": "waiting_for_ollama", "detail": str(error)}
