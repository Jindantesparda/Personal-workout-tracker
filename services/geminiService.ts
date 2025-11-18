import { GoogleGenAI, Type } from "@google/genai";
import { WorkoutLog, AIInsight, ExerciseType } from '../types';

const apiKey = process.env.API_KEY || '';

export const generateInsight = async (logs: WorkoutLog[]): Promise<AIInsight> => {
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  if (logs.length === 0) {
    return {
      analysis: "You haven't logged any workouts yet.",
      recommendation: "Start by logging your first Jump Rope, Pushup, Pullup, or Squat session today!",
      encouragement: "Every journey begins with a single step (or jump)."
    };
  }

  // Limit context window usage by sending only necessary data and recent history
  const recentLogs = logs.slice(0, 40).map(log => {
    const base = {
      date: log.date,
      type: log.type,
    };
    if (log.type === ExerciseType.BODY_WEIGHT) {
      return { ...base, bodyWeight: log.bodyWeight };
    }
    return {
      ...base,
      jumps: log.jumps,
      reps: log.reps,
      addedWeight: log.addedWeight
    };
  });

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `You are an elite fitness coach specializing in calisthenics, cardio, and weight management. 
  Analyze the provided JSON workout history. 
  Identify trends (increasing volume, plateaus, weight loss/gain). 
  Provide specific, actionable advice for Jump Rope, Pushups, Pullups, Squats, and Body Weight goals.
  Keep the tone motivating but analytical.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: JSON.stringify(recentLogs),
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING, description: "Brief analysis of current performance and body weight trends." },
            recommendation: { type: Type.STRING, description: "One specific technical or programming tip for the next workout." },
            encouragement: { type: Type.STRING, description: "A short motivational punchline." }
          },
          required: ["analysis", "recommendation", "encouragement"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIInsight;
    } else {
      throw new Error("Empty response from AI");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      analysis: "Could not analyze data at this moment.",
      recommendation: "Keep maintaining consistency.",
      encouragement: "You're doing great, keep pushing!"
    };
  }
};