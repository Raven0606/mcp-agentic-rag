import express, { json } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(json());

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const OLLAMA_MODEL = 'llama3.2';

const pythonPath = path.resolve(__dirname, '../venv/Scripts/python.exe');
const serverScriptPath = path.resolve(__dirname, '../mcp_server/server.py');
const systemInstruction = `
You are a university syllabus assistant. Format every response strictly as follows:
1. Start with a bold header: **<Course Code> — <Course Name>**
2. Group syllabus content under ### UNIT <Roman Numeral>: <Unit Title>
3. Split dash-separated or comma-separated topics into clean bullet points (one topic per bullet).
4. Merge any unit that was split across multiple retrieved documents into a single complete section.
5. If textbooks or reference books appear in the context, place them in a Markdown table with columns: | Type | Author(s) | Title | Publisher |.
Never output raw unformatted paragraphs from the PDF.
`;

const transport = new StdioClientTransport({
    command: pythonPath,
    args: [serverScriptPath],
    env: process.env
});

const mcpClient = new Client(
    { name: "node-rag-client", version: "1.0.0" },
    { capabilities: {} }
);

transport.onerror = (error) => console.error("MCP Error:", error);
transport.stderr?.on('data', (data) => console.error(`[Python]: ${data.toString()}`));

await mcpClient.connect(transport);
console.log("MCP Subsystem Connected.");

app.post('/api/search', async (req, res) => {
    const { query } = req.body;

    if (!query || !query.trim()) {
        return res.status(400).json({ source: '[INPUT ERROR]', context: '', answer: 'Query cannot be empty.' });
    }

    try {
        const toolResult = await mcpClient.callTool({
            name: "search_university_docs",
            arguments: { query }
        });

        const retrievedText = toolResult.content?.[0]?.text || "No relevant information found.";

        if (retrievedText.includes("No relevant information found") || retrievedText.includes("Error:")) {
            return res.json({
                source: '[FAISS DB]',
                context: retrievedText,
                answer: "I lack sufficient information in the university documents to answer that."
            });
        }

        const prompt = `You are a helpful university assistant. Answer the user's question using ONLY the provided context.\n\nContext:\n${retrievedText}\n\nQuestion:\n${query}`;

        const ollamaRes = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: OLLAMA_MODEL,
                prompt,
                stream: false
            })
        });

        if (!ollamaRes.ok) {
            throw new Error(`Ollama returned ${ollamaRes.status}: ${ollamaRes.statusText}`);
        }

        const aiData = await ollamaRes.json();

        res.json({
            source: '[FAISS + OLLAMA]',
            context: retrievedText,
            answer: aiData.response
        });

    } catch (e) {
        console.error("Generation error:", e);
        res.status(500).json({ source: '[ENGINE ERROR]', context: e.message, answer: "Generation failed." });
    }
});

app.listen(5000, () => console.log('API Gateway running on port 5000'));