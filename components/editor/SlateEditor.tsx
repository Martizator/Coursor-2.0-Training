"use client";

import { useCallback, useMemo } from "react";
import { createEditor, Descendant, Editor, Transforms, Element as SlateElement } from "slate";
import { Slate, Editable, withReact, RenderElementProps, RenderLeafProps } from "slate-react";
import { withHistory } from "slate-history";
import isHotkey from "is-hotkey";
import { CustomEditor, CustomElement } from "@/lib/slate-types";
import { EditorToolbar } from "./EditorToolbar";

interface SlateEditorProps {
  value: Descendant[];
  onChange: (value: Descendant[]) => void;
}

// Define hotkeys for formatting
const HOTKEYS: Record<string, string> = {
  "mod+b": "bold",
  "mod+i": "italic",
  "mod+u": "underline",
};

// Check if a mark is active
const isMarkActive = (editor: CustomEditor, format: string) => {
  const marks = Editor.marks(editor);
  return marks ? (marks as Record<string, boolean>)[format] === true : false;
};

// Toggle a mark
const toggleMark = (editor: CustomEditor, format: string) => {
  const isActive = isMarkActive(editor, format);
  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

// Check if a block type is active
const isBlockActive = (editor: CustomEditor, format: string) => {
  const [match] = Editor.nodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) && SlateElement.isElement(n) && (n as CustomElement).type === format,
  });
  return !!match;
};

// Toggle a block type
const toggleBlock = (editor: CustomEditor, format: string) => {
  const isActive = isBlockActive(editor, format);
  Transforms.setNodes<SlateElement>(
    editor,
    { type: isActive ? "paragraph" : format } as Partial<CustomElement>,
    { match: (n) => SlateElement.isElement(n) && Editor.isBlock(editor, n) }
  );
};

// Render element based on type
const Element = ({ attributes, children, element }: RenderElementProps) => {
  switch ((element as CustomElement).type) {
    case "heading-one":
      return (
        <h1
          {...attributes}
          className="text-3xl font-bold text-[var(--foreground)] mb-4 mt-6 first:mt-0"
        >
          {children}
        </h1>
      );
    case "heading-two":
      return (
        <h2
          {...attributes}
          className="text-2xl font-semibold text-[var(--foreground)] mb-3 mt-5 first:mt-0"
        >
          {children}
        </h2>
      );
    default:
      return (
        <p
          {...attributes}
          className="text-[var(--foreground)] leading-relaxed mb-3"
        >
          {children}
        </p>
      );
  }
};

// Render leaf (text formatting)
const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }
  if (leaf.italic) {
    children = <em>{children}</em>;
  }
  if (leaf.underline) {
    children = <u>{children}</u>;
  }
  return <span {...attributes}>{children}</span>;
};

export function SlateEditor({ value, onChange }: SlateEditorProps) {
  // Create editor instance with plugins
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  // Render element callback
  const renderElement = useCallback(
    (props: RenderElementProps) => <Element {...props} />,
    []
  );

  // Render leaf callback
  const renderLeaf = useCallback(
    (props: RenderLeafProps) => <Leaf {...props} />,
    []
  );

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      for (const hotkey in HOTKEYS) {
        if (isHotkey(hotkey, event)) {
          event.preventDefault();
          const mark = HOTKEYS[hotkey];
          toggleMark(editor, mark);
        }
      }
    },
    [editor]
  );

  return (
    <div className="bg-[var(--card)] rounded-2xl shadow-soft overflow-hidden">
      <Slate editor={editor} initialValue={value} onChange={onChange}>
        <EditorToolbar
          editor={editor}
          isMarkActive={isMarkActive}
          toggleMark={toggleMark}
          isBlockActive={isBlockActive}
          toggleBlock={toggleBlock}
        />
        <div className="p-6 min-h-[400px]">
          <Editable
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            onKeyDown={handleKeyDown}
            placeholder="Start writing your document..."
            className="outline-none min-h-[350px] text-[var(--foreground)]"
            spellCheck
            autoFocus
          />
        </div>
      </Slate>
    </div>
  );
}

