# Offline Agentic RAG — University Assistant

An offline-capable AI University Assistant that answers syllabus, schedule, and course questions from local PDF documents with exact page citations. Built on a decoupled three-tier architecture using the **Model Context Protocol (MCP)**, **FAISS**, and **Ollama**, it runs entirely on local hardware with no cloud APIs or internet dependency.

## Key Features
- **Fully Offline Execution:** Runs local embeddings (`nomic-embed-text`) and LLM generation (`llama3.2`) via Ollama.
- **Decoupled MCP Architecture:** Node.js communicates with a Python retrieval server over `stdio` using JSON-RPC, allowing the MCP server to be reused across other clients.
- **Grounded Answers with Citations:** Strictly answers from retrieved PDF chunks and includes a collapsible **Source Context** accordion displaying source filenames and page numbers.
- **Fast Local Vector Search:** Uses `faiss-cpu` with lazy in-memory caching to avoid reloading the index on every query.
- **Dark-Mode React UI:** Built with React and Vite, featuring Markdown rendering and quick-query suggestion chips.

Follow the instructions provided in user_setup_instructions for a complete setup guide.
