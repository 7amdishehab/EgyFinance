/**
 * @deprecated This file used `@google/generative-ai` (old SDK).
 * All AI features now use `@google/genai` (new SDK) directly in API routes.
 * Only `/api/health` still imports this file — it's been updated to use @google/genai too.
 *
 * This file is kept only to avoid breaking any accidental imports.
 * The active Gemini client is initialized inline in each API route.
 */

// No-op exports to prevent import errors if any file still references this module
export const genAI = null;
export const geminiModel = null;
