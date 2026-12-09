import { useState } from "react";
import "./AnswerExporter.css";
import { downloadStudyNote, markdownToPlainText } from "../utils/exportAnswer";

export default function AnswerExportBar({
  question = "",
  subject = "Syllabus",
  markdownContent = "",
}) {
  const [copiedType, setCopiedType] = useState(null); // "text" | "md" | null
  const [savedNote, setSavedNote] = useState(false);

  const triggerFeedback = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 1800);
  };

  const handleCopyPlainText = async () => {
    const plain = markdownToPlainText(markdownContent);
    await navigator.clipboard.writeText(plain);
    setCopiedType("text");
    setTimeout(() => setCopiedType(null), 1800);
  };

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(markdownContent);
    setCopiedType("md");
    setTimeout(() => setCopiedType(null), 1800);
  };

  const handleSaveStudyNote = () => {
    downloadStudyNote({
      title: question || "Syllabus Revision Note",
      subject,
      content: markdownContent,
    });
    triggerFeedback(setSavedNote);
  };

  return (
    <div className="export-toolbar" role="group" aria-label="Export controls">
      <button
        type="button"
        className="export-btn"
        onClick={handleCopyPlainText}
        title="Copy clean text without Markdown formatting"
      >
        {copiedType === "text" ? "Copied Answer" : "Copy Answer"}
      </button>

      <button
        type="button"
        className="export-btn"
        onClick={handleCopyMarkdown}
        title="Copy raw Markdown source"
      >
        {copiedType === "md" ? "Copied Markdown" : "Copy Markdown"}
      </button>

      <button
        type="button"
        className="export-btn export-btn--accent"
        onClick={handleSaveStudyNote}
        title="Download as a Markdown study note"
      >
        {savedNote ? "Saved Study Note" : "Save as Study Note"}
      </button>
    </div>
    
  );
}