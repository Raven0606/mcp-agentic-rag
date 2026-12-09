import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import AnswerExporterBar from './components/AnswerExporter.jsx';
import './ThreadHistory.css';

export default function ThreadHistoryPanel({ messages = [], turnRefs, onClearThread }) {
    const [showHistory, setShowHistory] = useState(true);

    const userTurns = messages.filter((m) => m.role === 'user');
    const hasThread = messages.length > 0;

    if (!hasThread) return null;

    const scrollToTurn = (turnId) => {
        const el = turnRefs?.current?.[turnId];
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    };

    return (
        <section className="thread-section" aria-label="Conversation thread">
            <div className="thread-toolbar">
                <span className="thread-count">
                    {userTurns.length} {userTurns.length === 1 ? 'Question' : 'Questions'} in Thread
                </span>
                <div className="thread-header-actions">
                    <button
                        type="button"
                        className="export-btn"
                        onClick={() => setShowHistory((prev) => !prev)}
                    >
                        {showHistory ? 'Hide Outline' : 'Show Outline'}
                    </button>
                    <button type="button" className="clear-btn" onClick={onClearThread}>
                        New Thread
                    </button>
                </div>
            </div>

            {showHistory && (
                <aside className="thread-sidebar" aria-label="Thread outline">
                    <div className="thread-sidebar__title">Jump to Question</div>
                    <ul className="thread-list">
                        {userTurns.map((turn, idx) => (
                            <li key={turn.id}>
                                <button
                                    type="button"
                                    className="thread-item-btn"
                                    onClick={() => scrollToTurn(turn.id)}
                                >
                                    <span className="thread-step">#{idx + 1}</span>
                                    <span className="thread-text">{turn.question}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>
            )}

            <div className="conversation-thread" aria-live="polite">
                {messages.map((msg) => {
                    if (msg.role === 'user') {
                        return (
                            <div
                                key={msg.id}
                                ref={(el) => {
                                    if (turnRefs?.current) turnRefs.current[msg.id] = el;
                                }}
                                className="user-turn-card"
                            >
                                <span className="turn-badge">You</span>
                                <p className="user-turn-text">{msg.question}</p>
                            </div>
                        );
                    }

                    return (
                        <div
                            key={msg.id}
                            ref={(el) => {
                                if (turnRefs?.current) turnRefs.current[msg.id] = el;
                            }}
                            className="result-card"
                        >
                            <div className="markdown-body">
                                <ReactMarkdown>{msg.answer}</ReactMarkdown>
                            </div>

                            {!msg.isConnectionError && (
                                <AnswerExporterBar
                                    question={msg.question}
                                    subject={msg.subject}
                                    markdownContent={msg.answer}
                                />
                            )}

                            {msg.context && (
                                <details className="source-accordion">
                                    <summary>View Source Context</summary>
                                    <pre>{msg.context}</pre>
                                </details>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}