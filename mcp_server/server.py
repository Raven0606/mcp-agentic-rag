import os
import sys
import warnings

# Prevent deprecation warnings from polluting stdout (breaks MCP stdio transport)
warnings.filterwarnings("ignore")

from mcp.server.mcpserver import MCPServer
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaEmbeddings

mcp = MCPServer("University_RAG")

_vector_store = None


def get_vector_store():
    global _vector_store
    if _vector_store is None:
        db_dir = os.path.join(os.path.dirname(__file__), "faiss_index")
        if not os.path.exists(db_dir):
            return None
        embeddings = OllamaEmbeddings(model="nomic-embed-text")
        _vector_store = FAISS.load_local(
            db_dir,
            embeddings,
            allow_dangerous_deserialization=True,
        )
    return _vector_store


@mcp.tool()
def search_university_docs(query: str) -> str:
    """
    Search the university documents for information about schedules, syllabi, and courses.
    Use this tool whenever the user asks a question about university-specific data.
    """
    try:
        vector_store = get_vector_store()
        if vector_store is None:
            return "Error: Vector database not found. Run ingest.py first."

        results = vector_store.similarity_search(query, k=3)
        if not results:
            return "No relevant information found in the documents."

        formatted_context = []
        for i, doc in enumerate(results):
            source = os.path.basename(doc.metadata.get("source", "Unknown file"))
            page = doc.metadata.get("page", "Unknown")
            formatted_context.append(
                f"--- Document {i + 1} ({source}, Page {page}) ---\n{doc.page_content}"
            )

        return "\n\n".join(formatted_context)
    except Exception as e:
        print(f"Tool execution error: {e}", file=sys.stderr)
        return f"Error: {str(e)}"


if __name__ == "__main__":
    mcp.run()