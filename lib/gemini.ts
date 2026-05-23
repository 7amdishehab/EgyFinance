import { GoogleGenerativeAI } from "@google/generative-ai";

const key = process.env.GEMINI_API_KEY;
if (!key) {
  console.error("[EgyFinance] GEMINI_API_KEY is missing from .env.local");
}

export const genAI = new GoogleGenerativeAI(key || "");
export const geminiModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
