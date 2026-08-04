"""API FastAPI para la demo local de RIGO."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator

from .rag import LocalRAGService, NoRelevantDocumentError, OllamaNotReadyError


logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger("rigo")
rag_service = LocalRAGService()


@asynccontextmanager
async def lifespan(_: FastAPI):
    status = rag_service.status()
    logger.info("RIGO backend iniciado (%s).", status["status"])
    yield


app = FastAPI(
    title="RIGO Local RAG API",
    version="0.1.0-demo",
    description="API local: ChromaDB + Ollama. No usa servicios de IA en la nube.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class ChatFilters(BaseModel):
    category: str | None = None
    year_start: int | None = Field(default=None, ge=1900, le=2100)
    year_end: int | None = Field(default=None, ge=1900, le=2100)
    pasillo: str | None = None

    @model_validator(mode="after")
    def years_are_ordered(self):
        if self.year_start and self.year_end and self.year_start > self.year_end:
            raise ValueError("year_start no puede ser mayor que year_end")
        return self


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1000, description="Pregunta del usuario")
    filters: ChatFilters | None = None


class SourceLocation(BaseModel):
    pasillo: int
    estante: str
    section: str
    tag_code: str


class ChatSource(BaseModel):
    id: str
    title: str
    author: str
    category: str
    year: int
    location: SourceLocation
    page: int
    status: Literal["available", "in_use", "reserved"] = "available"
    return_time: str | None = None
    excerpt: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[ChatSource]
    model: str


@app.get("/health")
def health() -> dict:
    """Estado de los requisitos locales, útil antes de abrir el frontend."""
    return rag_service.status()


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> dict:
    """Recupera fragmentos en ChromaDB y genera una respuesta con Ollama local."""
    try:
        filters = request.filters.model_dump() if request.filters else None
        return rag_service.answer(request.question.strip(), filters)
    except OllamaNotReadyError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except NoRelevantDocumentError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except Exception as error:
        logger.exception("Error durante la consulta RAG")
        raise HTTPException(status_code=500, detail="Error local al consultar RIGO. Revisa la consola del backend.") from error
