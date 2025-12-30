"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface KnowledgeSidebarProps {
  documentId: Id<"documents">;
}

export function KnowledgeSidebar({ documentId }: KnowledgeSidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [newKnowledge, setNewKnowledge] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const knowledge = useQuery(api.knowledge.listByDocument, { documentId });
  const createKnowledge = useMutation(api.knowledge.create);
  const deleteKnowledge = useMutation(api.knowledge.remove);

  const handleAddKnowledge = async () => {
    if (!newKnowledge.trim()) return;

    try {
      await createKnowledge({
        documentId,
        content: newKnowledge.trim(),
      });
      setNewKnowledge("");
      setIsAdding(false);
    } catch (error) {
      console.error("Failed to add knowledge:", error);
    }
  };

  const handleDeleteKnowledge = async (id: Id<"knowledge">) => {
    if (confirm("Are you sure you want to remove this knowledge?")) {
      try {
        await deleteKnowledge({ id });
      } catch (error) {
        console.error("Failed to delete knowledge:", error);
      }
    }
  };

  return (
    <aside
      className={`flex-shrink-0 border-r border-[var(--border)] bg-[var(--card)] transition-all duration-300 ${
        isOpen ? "w-72" : "w-12"
      }`}
    >
      {/* Toggle Button */}
      <div className="flex items-center justify-between p-3 border-b border-[var(--border)]">
        {isOpen && (
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-[var(--primary)]"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
              />
            </svg>
            <span className="text-sm font-medium text-[var(--foreground)]">Knowledge</span>
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-lg transition-colors"
          title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <svg
            className={`w-4 h-4 transition-transform ${isOpen ? "" : "rotate-180"}`}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5 8.25 12l7.5-7.5"
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="flex flex-col h-[calc(100%-49px)]">
          {/* Add Knowledge Button */}
          <div className="p-3 border-b border-[var(--border)]">
            {isAdding ? (
              <div className="space-y-2">
                <textarea
                  value={newKnowledge}
                  onChange={(e) => setNewKnowledge(e.target.value)}
                  placeholder="Enter reference text, notes, or information..."
                  className="w-full h-24 px-3 py-2 text-sm bg-[var(--muted)] border border-[var(--border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddKnowledge}
                    disabled={!newKnowledge.trim()}
                    className="flex-1 px-3 py-1.5 text-sm bg-[var(--primary)] text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => {
                      setIsAdding(false);
                      setNewKnowledge("");
                    }}
                    className="px-3 py-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAdding(true)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-[var(--primary)] bg-[var(--primary)]/10 rounded-xl font-medium hover:bg-[var(--primary)]/20 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Knowledge
              </button>
            )}
          </div>

          {/* Knowledge List */}
          <div className="flex-1 overflow-auto p-3 space-y-2">
            {knowledge === undefined ? (
              <div className="space-y-2">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-[var(--muted)] rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : knowledge.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-[var(--muted)] flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-[var(--muted-foreground)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
                    />
                  </svg>
                </div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  No knowledge added yet
                </p>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Add reference materials for AI assistance
                </p>
              </div>
            ) : (
              knowledge.map((entry) => (
                <div
                  key={entry._id}
                  className="group p-3 bg-[var(--muted)] rounded-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-[var(--foreground)] line-clamp-4">
                      {entry.content}
                    </p>
                    <button
                      onClick={() => handleDeleteKnowledge(entry._id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[var(--muted-foreground)] hover:text-red-500 transition-all flex-shrink-0"
                      title="Remove knowledge"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18 18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Info Footer */}
          {knowledge && knowledge.length > 0 && (
            <div className="p-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--muted-foreground)] text-center">
                {knowledge.length} knowledge {knowledge.length === 1 ? "entry" : "entries"}
              </p>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

