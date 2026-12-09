import { useEffect, useRef, useState } from 'react';
import ThreadHistory from './ThreadHistory.jsx';
import SideNav from './components/SideNav.jsx';
import './App.css';

const STORAGE_KEY = 'university_agent_saved_threads_v1';

function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function inferSubjectLabel(questionText = '', sourceText = '') {
    const combined = `${questionText} ${sourceText}`.toLowerCase();
    if (combined.includes('deep learning') || combined.includes('neural') || combined.includes('cnn')) {
        return 'Deep Learning';
    }
    if (combined.includes('nlp') || combined.includes('natural language') || combined.includes('token')) {
        return 'Natural Language Processing';
    }
    if (combined.includes('os') || combined.includes('operating system') || combined.includes('file system')) {
        return 'Operating Systems';
    }
    return 'University Syllabus';
}

function loadSavedThreads() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export default function App() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([]);
    const [activeThreadId, setActiveThreadId] = useState(null);
    const [savedThreads, setSavedThreads] = useState(loadSavedThreads);
    const [loading, setLoading] = useState(false);

    const inputRef = useRef(null);
    const turnRefs = useRef({});

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(savedThreads));
        } catch {
            // Ignore storage quota errors
        }
    }, [savedThreads]);

    const upsertThreadInHistory = (threadMessages, existingId = null) => {
        const hasAssistantReply = threadMessages.some((m) => m.role === 'assistant');
        if (!hasAssistantReply) return existingId;

        const firstUserTurn = threadMessages.find((m) => m.role === 'user');
        const title = firstUserTurn?.question || 'Syllabus Study Thread';
        const threadId = existingId || createId('thread');
        const savedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        setSavedThreads((prev) => {
            const nextEntry = {
                id: threadId,
                title,
                savedAt,
                messages: threadMessages,
            };
            const filtered = prev.filter((t) => t.id !== threadId);
            return [nextEntry, ...filtered];
        });

        return threadId;
    };

    const executeSearch = async (searchQuery) => {
        const trimmed = searchQuery.trim();
        if (!trimmed || loading) return;

        const userTurnId = createId('user');
        const assistantTurnId = createId('assistant');
        const threadId = activeThreadId || createId('thread');
        if (!activeThreadId) {
            setActiveThreadId(threadId);
        }

        const updatedWithUser = [
            ...messages,
            {
                id: userTurnId,
                role: 'user',
                question: trimmed,
            },
        ];

        setMessages(updatedWithUser);
        setQuery('');
        setLoading(true);

        try {
            const historyPayload = messages
                .filter((m) => m.role === 'user' || (m.role === 'assistant' && !m.isConnectionError))
                .slice(-6)
                .map((m) => ({
                    role: m.role,
                    content: m.role === 'user' ? m.question : m.answer,
                }));

            const res = await fetch('http://localhost:5000/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: trimmed,
                    history: historyPayload,
                }),
            });
            const data = await res.json();
            const isConnErr = data?.source === '[CONNECTION ERROR]';

            const finalMessages = [
                ...updatedWithUser,
                {
                    id: assistantTurnId,
                    role: 'assistant',
                    question: trimmed,
                    answer: data?.answer || 'No response returned from server.',
                    context: data?.context || '',
                    source: data?.source || '',
                    subject: data?.subject || inferSubjectLabel(trimmed, data?.source || data?.context),
                    isConnectionError: isConnErr,
                },
            ];

            setMessages(finalMessages);
            upsertThreadInHistory(finalMessages, threadId);
        } catch (error) {
            const errorMessages = [
                ...updatedWithUser,
                {
                    id: assistantTurnId,
                    role: 'assistant',
                    question: trimmed,
                    answer:
                        'Could not reach the backend at http://localhost:5000. Make sure `node server.js` is running.',
                    context: error.message,
                    source: '[CONNECTION ERROR]',
                    subject: inferSubjectLabel(trimmed, error.message),
                    isConnectionError: true,
                },
            ];

            setMessages(errorMessages);
            upsertThreadInHistory(errorMessages, threadId);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectTopic = (promptText, { autoSubmit } = {}) => {
        setQuery(promptText);
        if (autoSubmit) {
            executeSearch(promptText);
        } else {
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    };

    const startNewThread = () => {
        if (messages.length > 0) {
            upsertThreadInHistory(messages, activeThreadId);
        }
        setMessages([]);
        setActiveThreadId(null);
        setQuery('');
        turnRefs.current = {};
    };

    const handleOpenThread = (threadId) => {
        if (messages.length > 0 && activeThreadId) {
            upsertThreadInHistory(messages, activeThreadId);
        }
        const target = savedThreads.find((t) => t.id === threadId);
        if (!target) return;
        setActiveThreadId(target.id);
        setMessages(target.messages);
        turnRefs.current = {};
    };

    const handleDeleteThread = (threadId) => {
        setSavedThreads((prev) => prev.filter((t) => t.id !== threadId));
        if (activeThreadId === threadId) {
            setActiveThreadId(null);
        }
    };

    const handleClearAllThreads = () => {
        setSavedThreads([]);
        setActiveThreadId(null);
    };

    const hasThread = messages.length > 0;

    return (
        <div className="app-shell">
            <SideNav
                isOpen={sidebarOpen}
                onToggle={() => setSidebarOpen((prev) => !prev)}
                onNewThread={startNewThread}
                threads={savedThreads}
                activeThreadId={activeThreadId}
                onOpenThread={handleOpenThread}
                onDeleteThread={handleDeleteThread}
                onClearAllThreads={handleClearAllThreads}
                onSelectTopic={handleSelectTopic}
            />

            <main className="main-content">
                <div className="app-container">
                    <div className="app-header">
                        <div>
                            <h1>University Agent</h1>
                            <p className="subtitle">Ask about university syllabus</p>
                        </div>
                    </div>

                    {!hasThread && !loading && (
                        <div className="chip-wrapper">
                            {['Modules in Deep Learning?', 'Textbooks for NLP?', 'File System in OS?', 'Modules in DBMS?'].map((p, i) => (
                                <button
                                    key={i}
                                    className="suggestion-chip"
                                    onClick={() => executeSearch(p)}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    )}


                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            executeSearch(query);
                        }}
                    >
                        <textarea
                            ref={inputRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    executeSearch(query);
                                }
                            }}
                            placeholder={
                                hasThread
                                    ? 'Ask a follow-up (e.g., "Break Unit 2 down into key topics")...'
                                    : 'Ask a question... (Press Enter)'
                            }
                            className="query-input"
                        />

                        <div className="controls">
                            <button type="submit" disabled={loading || !query.trim()} className="submit-btn">
                                {loading ? (
                                    <div className="loader-container">
                                        <div className="loader-dot"></div>
                                        <div className="loader-dot"></div>
                                        <div className="loader-dot"></div>
                                    </div>
                                ) : hasThread ? (
                                    'Ask Follow-Up'
                                ) : (
                                    'Ask Agent'
                                )}
                            </button>
                            {hasThread && (
                                <button type="button" onClick={startNewThread} className="clear-btn">
                                    New Thread
                                </button>
                            )}
                        </div>
                    </form>
                    <ThreadHistory
                        messages={messages}
                        turnRefs={turnRefs}
                        onClearThread={startNewThread}
                    />
                </div>
            </main>
        </div>
    );
}