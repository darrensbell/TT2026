import { GoogleGenAI } from '@google/genai';

/**
 * Gets the API key from the environment variables or shim.
 * Prioritizes Vite environment variables for production.
 */
export const getApiKey = (): string => {
  // 1. Production: Check Vite environment variable
  if ((import.meta as any).env?.VITE_GEMINI_API_KEY) {
    return (import.meta as any).env.VITE_GEMINI_API_KEY;
  }

  // 2. Sandbox/Preview: Check for the browser shim (defined in index.html)
  if ((window as any).process?.env?.API_KEY) {
    return (window as any).process.env.API_KEY;
  }

  // 3. Fallback check
  if (typeof process !== 'undefined' && process.env?.API_KEY) {
    return process.env.API_KEY;
  }

  console.warn(
    'Google GenAI API Key is missing. Check your environment configuration.'
  );
  return '';
};

/**
 * Creates a configured instance of the Gemini Client.
 * Uses the governance-mandated @google/genai package.
 */
export const createAiClient = (): GoogleGenAI | null => {
  const key = getApiKey();
  if (!key) return null;

  return new GoogleGenAI({ apiKey: key });
};
