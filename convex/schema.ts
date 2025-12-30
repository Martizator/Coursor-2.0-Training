import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  
  documents: defineTable({
    userId: v.id("users"),
    title: v.string(),
    content: v.string(), // JSON stringified Slate content
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  knowledge: defineTable({
    documentId: v.id("documents"),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_document", ["documentId"]),
});

