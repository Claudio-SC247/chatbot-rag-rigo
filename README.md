# RIGO — demo RAG local para biblioteca

RIGO responde preguntas de biblioteca con un flujo que se ejecuta **íntegramente en la laptop**:

```text
React (localhost:3000) → FastAPI (localhost:8000) → ChromaDB local
                                                   → Ollama local (nomic-embed-text + qwen2.5:1.5b)
```

No usa claves API, Gemini, OpenAI ni ningún servicio de IA en la nube. Las preguntas, embeddings, documentos y respuestas permanecen en el equipo.

**Demo pública (solo interfaz):** [unaimp-rigo.vercel.app](https://unaimp-rigo.vercel.app/) aloja el frontend para revisión visual a distancia. Vercel no puede ejecutar el backend local (FastAPI + Ollama), por lo que el chat en esa URL responde con datos simulados, no con el motor RAG real. La demo funcional completa solo corre siguiendo los pasos de este README.

## Qué incluye la demo

- `POST /chat` recibe la pregunta y los filtros opcionales del kiosco.
- El backend indexa los archivos de `backend/data/` en ChromaDB mediante `nomic-embed-text`.
- Recupera hasta tres documentos relevantes, arma un prompt con ese contexto y genera la respuesta con `qwen2.5:1.5b` ejecutado por Ollama.
- La respuesta muestra las fuentes y su ubicación física. La interfaz usa esas fuentes reales para las tarjetas y el croquis.

Los cuatro archivos de `backend/data/` son **fixtures de demo elaborados para esta presentación**. `catalogo_ceramica_chulucanas.md` y `catalogo_ignacio_merino.md` representan fichas de catálogo; `reglamento_prestamo.md` y `horarios_biblioteca.md` contienen información de demostración. Deben sustituirse por documentos institucionales validados antes de producción.

## Requisitos

- Node.js 20 o superior.
- Python 3.11 a 3.13.
- Ollama instalado localmente.
- Al menos 5 GB de espacio libre para los modelos y dependencias.

Se eligió `qwen2.5:1.5b` porque es una opción pequeña para la GTX 1650 de 4 GB indicada en el proyecto y sigue funcionando, con más lentitud, solo con CPU. Ollama en Windows expone su API local en el puerto 11434 y funciona como aplicación nativa; consulta la [guía oficial para Windows](https://docs.ollama.com/windows) o la [instalación oficial para Linux](https://docs.ollama.com/linux) si aún no está instalado.

## Levantar la demo en Windows (PowerShell)

Abre tres terminales. Ejecuta los comandos desde la raíz del repositorio `Chatbot-Rigo`.

### Terminal 1 — Ollama y modelos locales

Si Ollama no está instalado, descarga el instalador oficial para Windows desde <https://ollama.com/download>. Al abrir la aplicación, queda ejecutándose en segundo plano. Si `ollama list` no responde, inicia el servicio en esta terminal:

```powershell
ollama serve
```

En otra terminal (o después de que el servicio ya esté en ejecución), descarga una sola vez los modelos locales:

```powershell
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
ollama list
```

### Terminal 2 — backend FastAPI

```powershell
cd "C:\RUTA\A\Chatbot-Rigo"
py -3.13 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install --upgrade pip
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

En el primer `POST /chat`, RIGO crea `backend/chroma_db/` y vectoriza los cuatro documentos. Las ejecuciones siguientes reutilizan el índice. Verifica el servicio desde el navegador en <http://127.0.0.1:8000/health> o la documentación interactiva en <http://127.0.0.1:8000/docs>.

Si el comando `py -3.13` no existe, instala Python 3 desde <https://www.python.org/downloads/> y reemplázalo por `python` en los mismos comandos.

### Terminal 3 — frontend React

```powershell
cd "C:\RUTA\A\Chatbot-Rigo"
pnpm install
pnpm run dev
```

Abre <http://localhost:3000>. El proxy de Vite dirige automáticamente `/api/chat` a `http://127.0.0.1:8000/chat`.

> Si `pnpm` no está instalado, habilítalo con `corepack enable` y luego ejecuta `corepack prepare pnpm@11.9.0 --activate` antes de los comandos anteriores.

## Levantar la demo en Linux

Abre tres terminales desde la raíz del repositorio.

### Terminal 1 — Ollama y modelos

Si aún no lo tienes, la instalación oficial es:

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Inicia el servicio si tu distribución no lo arrancó automáticamente y descarga los modelos:

```bash
ollama serve
```

En otra terminal:

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
ollama list
```

### Terminal 2 — backend FastAPI

```bash
cd /RUTA/A/Chatbot-Rigo
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install --upgrade pip
backend/.venv/bin/python -m pip install -r backend/requirements.txt
backend/.venv/bin/python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

### Terminal 3 — frontend React

```bash
cd /RUTA/A/Chatbot-Rigo
pnpm install
pnpm run dev
```

Abre <http://localhost:3000>.

## Prueba de presentación recomendada

1. Confirma que <http://127.0.0.1:8000/health> responde `"status":"ready"`.
2. Abre el frontend y pregunta: `¿Dónde está la cerámica de Chulucanas y qué técnica describe?`.
3. RIGO recuperará la ficha `Técnicas alfareras tradicionales del Bajo Piura`, responderá con la técnica de paleteado/ahumado y mostrará Pasillo 1, Estante A.
4. Pregunta: `¿Dónde encuentro información sobre Ignacio Merino?` para mostrar la fuente de Pasillo 2, Estante B.
5. También puedes probar horarios o préstamo. Recuerda presentar esos dos contenidos como datos de demostración, no como reglamento institucional definitivo.

## Configuración y solución de problemas

- No hace falta crear un archivo `.env` para la demo. Los valores por defecto son `http://127.0.0.1:11434`, `qwen2.5:1.5b` y `nomic-embed-text`. En `backend/.env.example` se documentan las variables disponibles, que pueden establecerse como variables de entorno si se cambia de modelo o puerto.
- Si el chat muestra que no se conecta a Ollama, ejecuta `ollama list`; luego inicia la aplicación/servicio con `ollama serve` y verifica que ambos modelos aparezcan en la lista.
- Si informa que faltan modelos, copia exactamente los `ollama pull` indicados por el error.
- Si se modifican los textos de `backend/data/`, el backend detecta el cambio de contenido y reconstruye el índice en la siguiente pregunta. Para reiniciar todo manualmente, detén el backend y elimina únicamente `backend/chroma_db/`.
- El frontend usa `/api` en desarrollo. Para separar frontend y backend en la LAN, crea `mvp/.env.local` con `VITE_RIGO_API_URL="http://IP_DEL_SERVIDOR:8000"` y añade ese origen a la lista CORS de `backend/app/main.py`.

## Límites de la demo

- El corpus es pequeño y de demostración; RIGO no conoce los fondos reales que no estén indexados.
- La disponibilidad de los ejemplares mostrados es una ficha de fixture, no un sistema de circulación en tiempo real.
- La respuesta depende del modelo local: en CPU o durante la primera indexación puede tardar varios segundos. Para la demo, arranca los tres servicios y realiza una consulta de prueba antes de presentar.
- El panel administrativo, QR, croquis, catálogo de inventario (`InventoryCatalog`) y los botones de valoración 👍/👎 (`MessageFeedback`) se conservan como interfaz visual sin conexión a datos reales; la integración real implementada para esta entrega es el flujo de consulta del kiosco (`POST /chat`).
