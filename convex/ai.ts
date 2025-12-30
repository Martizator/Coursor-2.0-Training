import { v } from "convex/values";
import { action } from "./_generated/server";
import OpenAI from "openai";

export const generateText = action({
  args: {
    prompt: v.string(),
    documentContent: v.string(),
    knowledge: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Build knowledge context
    const knowledgeContext = args.knowledge.length > 0
      ? `\n\nReference Knowledge:\n${args.knowledge.map((k, i) => `[${i + 1}] ${k}`).join("\n\n")}`
      : "";

    const systemPrompt = `You are a helpful AI writing assistant integrated into a document editor. Your role is to help users write, edit, and improve their documents.

When responding:
- Be concise and direct
- Focus on the user's specific request
- If asked to write content, write it directly without preamble
- If asked to edit, provide the improved version
- Reference the provided knowledge when relevant
- Match the tone and style of the existing document when possible

Current Document Content:
${args.documentContent || "(Empty document)"}${knowledgeContext}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: args.prompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      return {
        success: true,
        content: response.choices[0]?.message?.content || "No response generated.",
      };
    } catch (error) {
      console.error("OpenAI API error:", error);
      return {
        success: false,
        content: "Sorry, I encountered an error. Please try again.",
      };
    }
  },
});

