"use client";

import { CustomEditor } from "@/lib/slate-types";

interface ToolbarButtonProps {
  active: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  children: React.ReactNode;
  title: string;
}

function ToolbarButton({ active, onMouseDown, children, title }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onMouseDown={onMouseDown}
      title={title}
      className={`p-2 rounded-lg transition-colors ${
        active
          ? "bg-[var(--primary)] text-white"
          : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
      }`}
    >
      {children}
    </button>
  );
}

interface EditorToolbarProps {
  editor: CustomEditor;
  isMarkActive: (editor: CustomEditor, format: string) => boolean;
  toggleMark: (editor: CustomEditor, format: string) => void;
  isBlockActive: (editor: CustomEditor, format: string) => boolean;
  toggleBlock: (editor: CustomEditor, format: string) => void;
}

export function EditorToolbar({
  editor,
  isMarkActive,
  toggleMark,
  isBlockActive,
  toggleBlock,
}: EditorToolbarProps) {
  const handleMarkClick = (e: React.MouseEvent, format: string) => {
    e.preventDefault();
    toggleMark(editor, format);
  };

  const handleBlockClick = (e: React.MouseEvent, format: string) => {
    e.preventDefault();
    toggleBlock(editor, format);
  };

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)]">
      {/* Text Formatting */}
      <ToolbarButton
        active={isMarkActive(editor, "bold")}
        onMouseDown={(e) => handleMarkClick(e, "bold")}
        title="Bold (Ctrl+B)"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        active={isMarkActive(editor, "italic")}
        onMouseDown={(e) => handleMarkClick(e, "italic")}
        title="Italic (Ctrl+I)"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 4h4m-2 0 -4 16m0 0h4m-4 0H6" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        active={isMarkActive(editor, "underline")}
        onMouseDown={(e) => handleMarkClick(e, "underline")}
        title="Underline (Ctrl+U)"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" />
        </svg>
      </ToolbarButton>

      <div className="w-px h-6 bg-[var(--border)] mx-2" />

      {/* Block Types */}
      <ToolbarButton
        active={isBlockActive(editor, "heading-one")}
        onMouseDown={(e) => handleBlockClick(e, "heading-one")}
        title="Heading 1"
      >
        <span className="text-sm font-bold">H1</span>
      </ToolbarButton>

      <ToolbarButton
        active={isBlockActive(editor, "heading-two")}
        onMouseDown={(e) => handleBlockClick(e, "heading-two")}
        title="Heading 2"
      >
        <span className="text-sm font-bold">H2</span>
      </ToolbarButton>

      <ToolbarButton
        active={isBlockActive(editor, "paragraph")}
        onMouseDown={(e) => handleBlockClick(e, "paragraph")}
        title="Paragraph"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
        </svg>
      </ToolbarButton>
    </div>
  );
}

