import { GoogleGenAI, Type } from '@google/genai';
import { supabase } from '../../supabaseClient/client';
import { TokenContextManager } from '../../ai/contextManager';
import { DateSalesMetric } from '../../ai/forecasting/types';

const getApiKey = (): string => {
  return (window as any).process?.env?.API_KEY || '';
};

export interface AutopsyReport {
  event_name: string;
  grade: string;
  score: number;
  summary: string;
  revenue_captured: number;
  potential_revenue: number;
  lessons: AutopsyLesson[];
}

export interface AutopsyLesson {
  id: string;
  event_name: string;
  category: 'PRICING' | 'SEASONALITY' | 'MARKETING' | 'OPERATIONS';
  insight: string;
  tags: string[];
  impact_score: number;
  is_verified: boolean;
}

export const getAutopsy = async (
  eventName: string
): Promise<AutopsyReport | null> => {
  const { data, error } = await supabase
    .from('vault_autopsies')
    .select('*')
    .eq('event_name', eventName)
    .maybeSingle();

  if (error) return null;
  if (!data) return null;

  // Fetch lessons
  const { data: lessons } = await supabase
    .from('vault_lessons')
    .select('*')
    .eq('event_name', eventName);

  return {
    ...data,
    lessons: lessons || [],
  };
};

export const verifyLesson = async (lessonId: string, isVerified: boolean) => {
  const { error } = await supabase
    .from('vault_lessons')
    .update({ is_verified: isVerified })
    .eq('id', lessonId);

  if (error) throw error;
};

export const runAutopsy = async (
  eventName: string,
  dailyHistory: DateSalesMetric[],
  totalCapacity: number,
  maxPotentialRevenue: number
): Promise<AutopsyReport> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const totalRevenue = dailyHistory.reduce(
    (acc, d) => acc + d.daily_revenue,
    0
  );
  const totalTickets = dailyHistory.reduce(
    (acc, d) => acc + d.daily_tickets,
    0
  );

  // Calculate Yield Efficiency
  const yieldEfficiency =
    maxPotentialRevenue > 0 ? (totalRevenue / maxPotentialRevenue) * 100 : 0;
  const occupancy =
    totalCapacity > 0 ? (totalTickets / totalCapacity) * 100 : 0;

  const prompt = `
    ROLE: Commercial Theatre Analyst (The Coroner).
    TASK: Perform a post-mortem on the closed production "${eventName}".
    
    DATA:
    - Final Revenue: £${Math.round(totalRevenue)}
    - Max Potential Revenue (The Nut + Profit): £${Math.round(maxPotentialRevenue)}
    - Yield Efficiency: ${Math.round(yieldEfficiency)}% (Revenue captured vs Potential)
    - Final Occupancy: ${Math.round(occupancy)}%
    
    GOAL:
    1. Grade the show (A+ to F) based on Yield Efficiency.
    2. Write a brutally honest summary (max 50 words) on why it succeeded or failed.
    3. Extract 3 "Lessons" that can be applied to FUTURE shows.
    
    CRITICAL TAGGING RULES:
    You MUST tag each lesson with keywords from this controlled vocabulary ONLY:
    - Genres: "Musical", "Play", "Comedy", "Concert", "Family"
    - Scale: "Blockbuster", "Standard", "Fringe"
    - Months: "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"
    
    IMPACT SCORE:
    - Estimate the % impact this factor had (e.g. -15 for a 15% drop, +10 for a boost).
    
    FORMAT: JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: TokenContextManager.truncate(prompt),
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            grade: { type: Type.STRING },
            score: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            lessons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: {
                    type: Type.STRING,
                    enum: ['PRICING', 'SEASONALITY', 'MARKETING', 'OPERATIONS'],
                  },
                  insight: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  impact_score: {
                    type: Type.INTEGER,
                    description: '-10 to 10 scale of impact',
                  },
                },
              },
            },
          },
        },
      },
    });

    const result = JSON.parse(response.text?.trim() || '{}');

    // Save to DB
    const { error: autopsyError } = await supabase
      .from('vault_autopsies')
      .upsert({
        event_name: eventName,
        grade: result.grade,
        score: result.score,
        summary: result.summary,
        revenue_captured: totalRevenue,
        potential_revenue: maxPotentialRevenue,
      });

    if (autopsyError) throw autopsyError;

    // Save lessons
    let savedLessons: AutopsyLesson[] = [];
    if (result.lessons && result.lessons.length > 0) {
      // Clear old lessons first to avoid dupes on re-run
      await supabase.from('vault_lessons').delete().eq('event_name', eventName);

      const lessonRows = result.lessons.map((l: any) => ({
        event_name: eventName,
        category: l.category,
        insight: l.insight,
        tags: l.tags,
        impact_score: l.impact_score,
        is_verified: false,
      }));

      const { data: insertedLessons, error: lessonError } = await supabase
        .from('vault_lessons')
        .insert(lessonRows)
        .select();

      if (lessonError) throw lessonError;
      savedLessons = insertedLessons as AutopsyLesson[];
    }

    return {
      event_name: eventName,
      grade: result.grade,
      score: result.score,
      summary: result.summary,
      revenue_captured: totalRevenue,
      potential_revenue: maxPotentialRevenue,
      lessons: savedLessons,
    };
  } catch (err) {
    console.error('Autopsy Failed:', err);
    throw new Error('Failed to generate autopsy report.');
  }
};
