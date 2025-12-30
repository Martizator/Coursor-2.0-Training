import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { auth } from "./auth";

// Get all knowledge entries for a document
export const listByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return [];
    }
    
    // Verify user owns the document
    const document = await ctx.db.get(args.documentId);
    if (!document || document.userId !== userId) {
      return [];
    }
    
    const entries = await ctx.db
      .query("knowledge")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .order("desc")
      .collect();
    
    return entries;
  },
});

// Create a new knowledge entry
export const create = mutation({
  args: {
    documentId: v.id("documents"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    // Verify user owns the document
    const document = await ctx.db.get(args.documentId);
    if (!document || document.userId !== userId) {
      throw new Error("Document not found");
    }
    
    const entryId = await ctx.db.insert("knowledge", {
      documentId: args.documentId,
      content: args.content,
      createdAt: Date.now(),
    });
    
    return entryId;
  },
});

// Delete a knowledge entry
export const remove = mutation({
  args: { id: v.id("knowledge") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const entry = await ctx.db.get(args.id);
    if (!entry) {
      throw new Error("Knowledge entry not found");
    }
    
    // Verify user owns the document
    const document = await ctx.db.get(entry.documentId);
    if (!document || document.userId !== userId) {
      throw new Error("Document not found");
    }
    
    await ctx.db.delete(args.id);
    
    return args.id;
  },
});

