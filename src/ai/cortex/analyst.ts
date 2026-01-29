import { GoogleGenAI } from '@google/genai';
import { CortexPattern } from './types';
import { TokenContextManager } from '../contextManager';

const getApiKey = (): string | undefined => {
  if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  return undefined;
};

export const generateCortexReport = async (
  patterns: CortexPattern[]
): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey)
      return '## Error\nAI capabilities unavailable. API Key missing.';

    if (patterns.length === 0)
      return '## Insufficient Data\nThe Cortex has not learned any patterns yet. Please run a Learning Cycle first.';

    const ai = new GoogleGenAI({ apiKey });

    // 1. Convert patterns to readable English for the LLM
    const patternContext = patterns
      .map((p) => {
        // Clean up the JSON string slightly for better readability
        const dataStr = JSON.stringify(p.pattern_data, null, 2);
        return `Pattern Found: ${p.pattern_code}\nConfidence Level: ${Math.round(p.confidence_score * 100)}%\nDetails: ${dataStr}\n`;
      })
      .join('\n---\n');

    // 2. Prompt Engineering: Formal Business Audit
    const prompt = `
      Generate a **Commercial Strategy Audit** based on the mathematical patterns extracted from a theatre's sales database.
      
      DATA PATTERNS:
      ${patternContext}

      STRICT STYLE GUIDELINES:
      1. **Tone:** Professional, objective, and analytical.
      2. **Spelling:** Use perfect Standard English. Do NOT use "Priod", "Dspite", "Ttal".
      3. **Format:** Use Markdown with clear headers.

      REPORT STRUCTURE:
      ### 1. Executive Yield & Risk Profile
      ### 2. Temporal & Seasonal Analysis
      ### 3. Inventory & Pricing Dynamics
      ### 4. Strategic Recommendations
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: TokenContextManager.truncate(prompt),
      config: {
        temperature: 0.1,
        topK: 40,
        topP: 0.95,
      },
    });

    return response.text?.trim() || '## Analysis Error\nNo text generated.';
  } catch (error: any) {
    console.error('Cortex Analyst Error:', error);
    return `## Analysis Failed\nAn error occurred while generating the report: ${error.message}`;
  }
};
