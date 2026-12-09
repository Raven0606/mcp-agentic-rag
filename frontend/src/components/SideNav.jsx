import { useState } from 'react';
import { SYLLABUS_DATA } from '../data/SyllabusMap.js';
import robotAgent from '../assets/robot-agent.png';
import './SideNav.css';

export default function SideNav({
    isOpen,
    onToggle,
    onNewThread,
    threads = [],
    activeThreadId = null,
    onOpenThread,
    onDeleteThread,
    onClearAllThreads,
    onSelectTopic,
}) {
    const [activeTab, setActiveTab] = useState('history'); // 'history' | 'syllabus'
    const [selectedSubjectId, setSelectedSubjectId] = useState(SYLLABUS_DATA[0]?.id || '');
    const [autoSubmit, setAutoSubmit] = useState(false);

    const activeSubject =
        SYLLABUS_DATA.find((s) => s.id === selectedSubjectId) || SYLLABUS_DATA[0];

    const handleTopicClick = (unitLabel, topic) => {
        const prompt = `Explain ${topic} (${activeSubject.name}, ${unitLabel}) for exam prep`;
        onSelectTopic(prompt, { autoSubmit });
    };

    return (
        <>
            {isOpen && (
                <div
                    className="sidenav-mobile-backdrop"
                    onClick={onToggle}
                    role="presentation"
                />
            )}

            <aside
                className={`side-nav ${isOpen ? 'side-nav--open' : 'side-nav--collapsed'}`}
                aria-label="Main navigation"
            >
                {/* Peeking robot attached to the right edge of the sidebar */}
                <div className={`sidebar-robot-peek ${isOpen ? 'sidebar-robot-peek--visible' : ''}`}>
                    <img
                        src={robotAgent}
                        alt=""
                        aria-hidden="true"
                        className="sidebar-robot-img"
                    />
                </div>
                <div className="side-nav__top">
                    <button
                        type="button"
                        className="nav-icon-btn"
                        onClick={onToggle}
                        title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                        aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                    >
                        ☰
                    </button>
                    {isOpen && <span className="side-nav__brand">University Agent</span>}
                </div>

                <div className="side-nav__actions">
                    <button
                        type="button"
                        className="nav-new-btn"
                        onClick={onNewThread}
                        title="New Thread"
                    >
                        <span className="nav-btn-icon">＋</span>
                        {isOpen && <span>New Thread</span>}
                    </button>
                </div>

                {isOpen && (
                    <>
                        <div className="side-nav__tabs" role="tablist">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'history'}
                                className={`side-nav__tab ${
                                    activeTab === 'history' ? 'side-nav__tab--active' : ''
                                }`}
                                onClick={() => setActiveTab('history')}
                            >
                                History ({threads.length})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'syllabus'}
                                className={`side-nav__tab ${
                                    activeTab === 'syllabus' ? 'side-nav__tab--active' : ''
                                }`}
                                onClick={() => setActiveTab('syllabus')}
                            >
                                Syllabus Map
                            </button>
                        </div>

                        {activeTab === 'history' ? (
                            <div className="side-nav__panel">
                                <div className="side-nav__section-header">
                                    <span className="side-nav__section-title">Recent Threads</span>
                                    {threads.length > 0 && onClearAllThreads && (
                                        <button
                                            type="button"
                                            className="nav-clear-link"
                                            onClick={onClearAllThreads}
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>

                                {threads.length === 0 ? (
                                    <p className="side-nav__empty">No saved threads yet.</p>
                                ) : (
                                    <ul className="nav-history-list">
                                        {threads.map((thread) => {
                                            const isActive = thread.id === activeThreadId;
                                            return (
                                                <li
                                                    key={thread.id}
                                                    className={`nav-history-item ${
                                                        isActive ? 'nav-history-item--active' : ''
                                                    }`}
                                                >
                                                    <button
                                                        type="button"
                                                        className="nav-history-open"
                                                        onClick={() => onOpenThread(thread.id)}
                                                        title={thread.title}
                                                    >
                                                        <span className="nav-history-title">
                                                            {thread.title}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="nav-history-delete"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onDeleteThread(thread.id);
                                                        }}
                                                        title="Delete thread"
                                                        aria-label={`Delete ${thread.title}`}
                                                    >
                                                        ✕
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        ) : (
                            <div className="side-nav__panel side-nav__syllabus">
                                <div className="drawer-subject-tabs" role="tablist">
                                    {SYLLABUS_DATA.map((subject) => (
                                        <button
                                            key={subject.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={subject.id === activeSubject?.id}
                                            className={`subject-tab-btn ${
                                                subject.id === activeSubject?.id
                                                    ? 'subject-tab-btn--active'
                                                    : ''
                                            }`}
                                            onClick={() => setSelectedSubjectId(subject.id)}
                                        >
                                            {subject.name}
                                        </button>
                                    ))}
                                </div>

                                <label className="drawer-auto-toggle">
                                    <input
                                        type="checkbox"
                                        checked={autoSubmit}
                                        onChange={(e) => setAutoSubmit(e.target.checked)}
                                    />
                                    <span>Run query on click</span>
                                </label>

                                {activeSubject && (
                                    <div className="drawer-units-list">
                                        {activeSubject.units.map((u, idx) => (
                                            <details
                                                key={u.unit}
                                                className="unit-accordion"
                                                open={idx === 0}
                                            >
                                                <summary className="unit-accordion__summary">
                                                    <span className="unit-badge">{u.unit}</span>
                                                    <span className="unit-title">{u.title}</span>
                                                </summary>

                                                <ul className="unit-topic-list">
                                                    {u.topics.map((topic) => (
                                                        <li key={topic}>
                                                            <button
                                                                type="button"
                                                                className="topic-btn"
                                                                onClick={() =>
                                                                    handleTopicClick(u.unit, topic)
                                                                }
                                                            >
                                                                <span>{topic}</span>
                                                                <span className="topic-arrow">→</span>
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </details>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </aside>
        </>
    );
}