# Offline Agentic RAG — User & Setup Instructions

An offline-capable University Assistant that answers syllabus and course questions from local PDF documents with exact page citations.

## Architecture
- **Frontend:** React + Vite (`http://localhost:5173`)
- **API Gateway:** Node.js + Express (`http://localhost:5000`) acting as an MCP Client
- **Retrieval Server:** Python MCP Server (`stdio` transport) + FAISS vector store
- **Local AI Engine:** Ollama (`http://localhost:11434`) running `nomic-embed-text` (embeddings) and `llama3.2` (generation)

---

## Prerequisites
Install these tools before setting up the project:
1. **Python 3.12** (recommended on Windows to avoid C++ build errors)
2. **Node.js** (v18 or higher)
3. **Git**
4. **Ollama** — [Download Ollama](https://ollama.com) or install via PowerShell:
   ```powershell
   winget install Ollama.Ollama
   ```

---

## 1. Clone the Repository
```powershell
git clone https://github.com/Raven0606/mcp-agentic-rag.git
cd mcp-agentic-rag
```

---

## 2. Pull Local Ollama Models (One-Time Download)
Open a terminal and download the embedding and chat models. Once downloaded, no internet connection is required.

```powershell
ollama pull nomic-embed-text
ollama pull llama3.2
```

Verify both models are installed:
```powershell
ollama list
```

---

## 3. Set Up the Python MCP Server & Vector Index
1. Create and activate a Python 3.12 virtual environment in the project root:
   ```powershell
   py -3.12 -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

2. Install Python dependencies:
   ```powershell
   pip install -r mcp_server/requirements.txt
   ```

3. Add your university PDF files into the `mcp_server/data/` folder.

4. Run the ingestion script to build the local FAISS vector index:
   ```powershell
   cd mcp_server
   python ingest.py
   cd ..
   ```
   *You should see `Offline ingestion complete.` and a new `mcp_server/faiss_index/` folder.*

---

## 4. Install Node.js Dependencies
Install packages for both the backend gateway and the React frontend:

```powershell
cd backend
npm install

cd ../frontend
npm install
cd ..
```

---

## 5. Run the Application
Make sure Ollama is running in the background, then open **two terminals**:

**Terminal 1 — Start the Backend (API Gateway + MCP Server):**
```powershell
cd backend
node server.js
```
Wait until you see:
- `MCP Subsystem Connected.`
- `API Gateway running on port 5000`

**Terminal 2 — Start the Frontend:**
```powershell
cd frontend
npm run dev
```

Open your browser to the local URL shown in Terminal 2 (typically `http://localhost:5173`).

---

## Adding or Updating PDFs Later
Whenever you add new PDFs to `mcp_server/data/`, rebuild the FAISS index:
```powershell
cd mcp_server
..\venv\Scripts\python.exe ingest.py
```
Then restart `node server.js` in Terminal 1.

---

## Troubleshooting
- **`ECONNREFUSED 127.0.0.1:11434`:** Ollama is not running. Launch the Ollama app or run `ollama serve` in a separate terminal.
- **`Vector database not found`:** Run `python ingest.py` inside `mcp_server/` before starting the backend.
- **Windows Smart App Control blocks `.pyd` files:** Use the official Python 3.12 installer from python.org or run the Python server inside WSL.