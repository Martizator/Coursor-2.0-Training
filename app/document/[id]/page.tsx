"use client";

import { useQuery, useMutation } from "convex/react";
import { useConvexAuth } from "convex/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import { SlateEditor } from "@/components/editor/SlateEditor";
import { KnowledgeSidebar } from "@/components/editor/KnowledgeSidebar";
import { AIChatSidebar } from "@/components/editor/AIChatSidebar";
import { Descendant } from "slate";

export default function DocumentPage() {
  const params = useParams();
  const documentId = params.id as string;
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const router = useRouter();

  const document = useQuery(
    api.documents.get,
    documentId ? { id: documentId as Id<"documents"> } : "skip"
  );
  
  const updateDocument = useMutation(api.documents.update);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState<Descendant[]>([]);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Initialize content from document
  useEffect(() => {
    if (document) {
      setTitle(document.title);
      try {
        const parsed = JSON.parse(document.content);
        setContent(parsed);
      } catch {
        setContent([{ type: "paragraph", children: [{ text: "" }] }]);
      }
      setLastSaved(new Date(document.updatedAt));
    }
  }, [document]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, authLoading, router]);

  // Auto-save with debounce
  const saveDocument = useCallback(
    async (newTitle?: string, newContent?: Descendant[]) => {
      if (!documentId) return;
      
      setSaveStatus("saving");
      try {
        await updateDocument({
          id: documentId as Id<"documents">,
          title: newTitle ?? title,
          content: JSON.stringify(newContent ?? content),
        });
        setSaveStatus("saved");
        setLastSaved(new Date());
      } catch (error) {
        console.error("Failed to save:", error);
        setSaveStatus("unsaved");
      }
    },
    [documentId, title, content, updateDocument]
  );

  // Debounced content save
  useEffect(() => {
    if (!document) return;
    
    const timeoutId = setTimeout(() => {
      if (JSON.stringify(content) !== document.content || title !== document.title) {
        saveDocument(title, content);
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [content, title, document, saveDocument]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    setSaveStatus("unsaved");
  };

  const handleContentChange = (newContent: Descendant[]) => {
    setContent(newContent);
    setSaveStatus("unsaved");
  };

  // Get plain text content for AI
  const getPlainTextContent = useCallback(() => {
    const extractText = (nodes: Descendant[]): string => {
      return nodes
        .map((node) => {
          if ("text" in node) return node.text;
          if ("children" in node) return extractText(node.children as Descendant[]);
          return "";
        })
        .join("\n");
    };
    return extractText(content);
  }, [content]);

  if (authLoading || !document) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="animate-pulse text-[var(--muted-foreground)]">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--background)]">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-[var(--border)] bg-[var(--card)] px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-lg transition-colors"
              title="Back to Dashboard"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                />
              </svg>
            </Link>
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              placeholder="Untitled Document"
              className="text-lg font-semibold text-[var(--foreground)] bg-transparent border-none outline-none focus:ring-0 placeholder:text-[var(--muted-foreground)] w-64"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
            {saveStatus === "saving" && (
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Saving...
              </span>
            )}
            {saveStatus === "saved" && lastSaved && (
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                Saved {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
            {saveStatus === "unsaved" && (
              <span className="text-amber-500">Unsaved changes</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Knowledge */}
        <KnowledgeSidebar documentId={documentId as Id<"documents">} />

        {/* Main Editor */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-3xl mx-auto py-8 px-6">
            <SlateEditor
              value={content}
              onChange={handleContentChange}
            />
          </div>
        </main>

        {/* Right Sidebar - AI Chat */}
        <AIChatSidebar
          documentId={documentId as Id<"documents">}
          getDocumentContent={getPlainTextContent}
        />
      </div>
    </div>
  );
}

