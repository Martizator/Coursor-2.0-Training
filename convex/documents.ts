import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { auth } from "./auth";

// Get all documents for the current user
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return [];
    }
    
    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
    
    return documents;
  },
});

// Get a single document by ID
export const get = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return null;
    }
    
    const document = await ctx.db.get(args.id);
    
    if (!document || document.userId !== userId) {
      return null;
    }
    
    return document;
  },
});

// Create a new document
export const create = mutation({
  args: {
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const now = Date.now();
    const initialContent = JSON.stringify([
      {
        type: "paragraph",
        children: [{ text: "" }],
      },
    ]);
    
    const documentId = await ctx.db.insert("documents", {
      userId,
      title: args.title || "Untitled Document",
      content: initialContent,
      createdAt: now,
      updatedAt: now,
    });
    
    return documentId;
  },
});

// Update document title and/or content
export const update = mutation({
  args: {
    id: v.id("documents"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const document = await ctx.db.get(args.id);
    
    if (!document || document.userId !== userId) {
      throw new Error("Document not found");
    }
    
    const updates: Partial<{ title: string; content: string; updatedAt: number }> = {
      updatedAt: Date.now(),
    };
    
    if (args.title !== undefined) {
      updates.title = args.title;
    }
    
    if (args.content !== undefined) {
      updates.content = args.content;
    }
    
    await ctx.db.patch(args.id, updates);
    
    return args.id;
  },
});

// Delete a document
export const remove = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const document = await ctx.db.get(args.id);
    
    if (!document || document.userId !== userId) {
      throw new Error("Document not found");
    }
    
    // Delete all associated knowledge entries
    const knowledgeEntries = await ctx.db
      .query("knowledge")
      .withIndex("by_document", (q) => q.eq("documentId", args.id))
      .collect();
    
    for (const entry of knowledgeEntries) {
      await ctx.db.delete(entry._id);
    }
    
    // Delete the document
    await ctx.db.delete(args.id);
    
    return args.id;
  },
});

