"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AIChatSidebarProps {
  documentId: Id<"documents">;
  getDocumentContent: () => string;
}

export function AIChatSidebar({ documentId, getDocumentContent }: AIChatSidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const knowledge = useQuery(api.knowledge.listByDocument, { documentId });
  const generateText = useAction(api.ai.generateText);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const documentContent = getDocumentContent();
      const knowledgeContent = knowledge?.map((k) => k.content) || [];

      const response = await generateText({
        prompt: userMessage.content,
        documentContent,
        knowledge: knowledgeContent,
      });

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.content,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI generation failed:", error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <aside
      className={`flex-shrink-0 border-l border-[var(--border)] bg-[var(--card)] transition-all duration-300 ${
        isOpen ? "w-80" : "w-12"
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
                d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z"
              />
            </svg>
            <span className="text-sm font-medium text-[var(--foreground)]">AI Assistant</span>
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-lg transition-colors"
          title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <svg
            className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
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
          {/* Messages Area */}
          <div className="flex-1 overflow-auto p-3 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-[var(--primary)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z"
                    />
                  </svg>
                </div>
                <h3 className="text-sm font-medium text-[var(--foreground)] mb-1">
                  AI Writing Assistant
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mb-4">
                  Ask me to write, edit, or improve your document
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => setInput("Help me write an introduction for this document")}
                    className="w-full px-3 py-2 text-xs text-left bg-[var(--muted)] rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  >
                    &quot;Help me write an introduction...&quot;
                  </button>
                  <button
                    onClick={() => setInput("Summarize my document so far")}
                    className="w-full px-3 py-2 text-xs text-left bg-[var(--muted)] rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  >
                    &quot;Summarize my document so far&quot;
                  </button>
                  <button
                    onClick={() => setInput("Suggest improvements for clarity")}
                    className="w-full px-3 py-2 text-xs text-left bg-[var(--muted)] rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  >
                    &quot;Suggest improvements for clarity&quot;
                  </button>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                        message.role === "user"
                          ? "bg-[var(--primary)] text-white"
                          : "bg-[var(--muted)] text-[var(--foreground)]"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[var(--muted)] px-3 py-2 rounded-xl">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" />
                        <span
                          className="w-2 h-2 bg-[var(--muted-foreground)] rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        />
                        <span
                          className="w-2 h-2 bg-[var(--muted-foreground)] rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Clear Chat Button */}
          {messages.length > 0 && (
            <div className="px-3 py-2 border-t border-[var(--border)]">
              <button
                onClick={clearChat}
                className="w-full text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                Clear conversation
              </button>
            </div>
          )}

          {/* Input Area */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-[var(--border)]">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI to help..."
                disabled={isLoading}
                className="flex-1 px-3 py-2 text-sm bg-[var(--muted)] border border-[var(--border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="px-3 py-2 bg-[var(--primary)] text-white rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
                  />
                </svg>
              </button>
            </div>
            {knowledge && knowledge.length > 0 && (
              <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                Using {knowledge.length} knowledge {knowledge.length === 1 ? "entry" : "entries"}
              </p>
            )}
          </form>
        </div>
      )}
    </aside>
  );
}

