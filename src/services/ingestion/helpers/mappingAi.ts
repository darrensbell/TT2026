// I have read the Governance File
import { GoogleGenAI, Type } from '@google/genai';
import { REQUIRED_HEADERS } from './rowProcessor';

export const suggestMappings = async (
  csvHeaders: string[]
): Promise<Record<string, string>> => {
  const apiKey = (window as any).process?.env?.API_KEY;
  if (!apiKey) return {};

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    TASK: Map CSV headers to internal system fields for a theatre ticketing database.
    
    CSV HEADERS:
    ${csvHeaders.join(', ')}
    
    INTERNAL FIELDS:
    ${REQUIRED_HEADERS.join(', ')}
    (Plus optional: Channel Name, Price Band Name, Performance Date Time, Performance Start Time, Comp Tickets)

    RULES:
    1. Only return matches with high confidence.
    2. Respond with JSON only.
    3. JSON Format: { "Internal Field Name": "Matched CSV Header" }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: Object.fromEntries(
            REQUIRED_HEADERS.map((h) => [h, { type: Type.STRING }])
          ),
        },
      },
    });

    return JSON.parse(response.text?.trim() || '{}');
  } catch (err) {
    console.error('AI Mapping Suggestion Failed:', err);
    return {};
  }
};
