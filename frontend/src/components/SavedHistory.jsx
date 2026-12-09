import './SavedHistory.css';
export default function SavedThreadsHistory({
    threads = [],
    activeThreadId = null,
    onOpenThread,
    onDeleteThread,
    onClearAllThreads,
}) {
    if (!threads.length) return null;

    return (
        <section className="saved-history-section" aria-label="Saved thread history">
            <div className="saved-history-header">
                <h2 className="saved-history-title">History ({threads.length})</h2>
                {onClearAllThreads && (
                    <button
                        type="button"
                        className="clear-btn"
                        onClick={onClearAllThreads}
                    >
                        Clear History
                    </button>
                )}
            </div>

            <ul className="saved-history-list">
                {threads.map((thread) => {
                    const isCurrent = thread.id === activeThreadId;
                    const questionCount = thread.messages.filter((m) => m.role === 'user').length;

                    return (
                        <li
                            key={thread.id}
                            className={`saved-history-item ${isCurrent ? 'saved-history-item--active' : ''}`}
                        >
                            <button
                                type="button"
                                className="saved-history-open-btn"
                                onClick={() => onOpenThread(thread.id)}
                            >
                                <span className="saved-history-item-title">{thread.title}</span>
                                <span className="saved-history-item-meta">
                                    {questionCount} {questionCount === 1 ? 'question' : 'questions'}
                                    {thread.savedAt ? ` • ${thread.savedAt}` : ''}
                                </span>
                            </button>

                            <button
                                type="button"
                                className="export-btn"
                                onClick={() => onDeleteThread(thread.id)}
                                aria-label={`Delete thread ${thread.title}`}
                            >
                                Delete
                            </button>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}