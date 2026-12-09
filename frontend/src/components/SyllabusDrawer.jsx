import { useEffect, useState } from 'react';
import { SYLLABUS_DATA } from '../data/SyllabusMap.js';
import './SyllabusDrawer.css';

export default function SyllabusDrawer({ isOpen, onClose, onSelectTopic }) {
    const [selectedSubjectId, setSelectedSubjectId] = useState(SYLLABUS_DATA[0].id);
    const [autoSubmit, setAutoSubmit] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const activeSubject =
        SYLLABUS_DATA.find((s) => s.id === selectedSubjectId) || SYLLABUS_DATA[0];

    const handleTopicClick = (unitLabel, topic) => {
        const prompt = `Explain ${topic} (${activeSubject.name}, ${unitLabel}) for exam prep`;
        onSelectTopic(prompt, { autoSubmit });
        onClose();
    };

    return (
        <div className="drawer-backdrop" onClick={onClose} role="presentation">
            <aside
                className="syllabus-drawer"
                onClick={(e) => e.stopPropagation()}
                aria-label="Syllabus Map and Unit Outline"
            >
                <div className="drawer-header">
                    <div>
                        <h2 className="drawer-title">Syllabus Map</h2>
                        <p className="drawer-subtitle">Click any topic to build an exam-prep query</p>
                    </div>
                    <button
                        type="button"
                        className="drawer-close-btn"
                        onClick={onClose}
                        aria-label="Close syllabus drawer"
                    >
                        ✕
                    </button>
                </div>

                <div className="drawer-subject-tabs" role="tablist">
                    {SYLLABUS_DATA.map((subject) => (
                        <button
                            key={subject.id}
                            type="button"
                            role="tab"
                            aria-selected={subject.id === activeSubject.id}
                            className={`subject-tab-btn ${
                                subject.id === activeSubject.id ? 'subject-tab-btn--active' : ''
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
                    <span>Run query immediately on click</span>
                </label>

                <div className="drawer-units-list">
                    {activeSubject.units.map((u, idx) => (
                        <details key={u.unit} className="unit-accordion" open={idx === 0}>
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
                                            onClick={() => handleTopicClick(u.unit, topic)}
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
            </aside>
        </div>
    );
}