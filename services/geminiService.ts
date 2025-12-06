
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysisResult, FollowUpRecommendation, VisualAnalysisResult } from "../types";

// Initialize AI client only if key exists to prevent crashes
const getAiClient = () => {
  if (process.env.API_KEY) {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return null;
};

export const analyzeFeedback = async (
  comment: string,
  rating: number
): Promise<GeminiAnalysisResult> => {
  const ai = getAiClient();
  if (!ai) {
    return {
      category: "General",
      sentiment: rating <= 2 ? "Negative" : "Neutral",
      summary: comment
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this patient feedback for an ENT hospital. Rating: ${rating}/5. Comment: "${comment}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            sentiment: { type: Type.STRING, enum: ["Positive", "Neutral", "Negative", "Urgent"] },
            summary: { type: Type.STRING },
          },
          required: ["category", "sentiment", "summary"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as GeminiAnalysisResult;
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      category: "Uncategorized",
      sentiment: "Neutral",
      summary: comment,
    };
  }
};

export const analyzeMedicalImage = async (base64Image: string, patientName: string = "Patient", day: number = 1): Promise<VisualAnalysisResult> => {
  const ai = getAiClient();
  const fallback: VisualAnalysisResult = {
    status: 'Concern',
    triageStatus: 'Yellow',
    observation: "Unable to analyze image automatically.",
    advice: "Please consult your doctor directly.",
    quickFix: "Keep the area clean and dry.",
    empathyMessage: "We want to make sure you are safe.",
    logicalStat: "Visual assessment pending",
    emotionalBenefit: "Let's double check with the doctor",
    confidence: 0,
    recoveryPhase: "Monitoring",
    scarProbability: "Unknown"
  };

  if (!ai) return fallback;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image
          }
        },
        {
          text: `You are 'Divine Wellness Triage Nurse'. Analyze this ENT post-op image for ${patientName} on Recovery Day ${day}.
          
          Philosophy: 
          1. DO NOT give a percentage score. It is misleading.
          2. Use a Traffic Light System: Green (Consistent with norms), Yellow (Keep an eye on it), Red (Contact Doctor).
          3. Focus on reassurance and compliance.
          
          Task:
          1. Triage Status: "Green", "Yellow", "Red".
          2. Observation: Non-alarmist visual description.
          3. Advice: One specific hygiene or care tip for Day ${day}.
          4. Quick Fix: Simple home remedy (e.g. "Ice pack").
          5. Empathy Message: "Feel, Felt, Found" structure reassuring them about their progress.
          6. Logical Stat: "Appearance is consistent with Day ${day} protocols".
          7. Emotional Benefit: "You are staying on track".
          
          DISCLAIMER: You are AI.
          Output JSON.`
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ["Normal", "Concern", "Critical"] },
            triageStatus: { type: Type.STRING, enum: ["Green", "Yellow", "Red"] },
            observation: { type: Type.STRING },
            advice: { type: Type.STRING },
            quickFix: { type: Type.STRING },
            empathyMessage: { type: Type.STRING },
            logicalStat: { type: Type.STRING },
            emotionalBenefit: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            recoveryPhase: { type: Type.STRING },
            scarProbability: { type: Type.STRING }
          },
          required: ["status", "triageStatus", "observation", "advice", "recoveryPhase", "scarProbability", "empathyMessage", "logicalStat", "emotionalBenefit"]
        }
      }
    });

    const text = response.text;
    if (!text) return fallback;
    return JSON.parse(text) as VisualAnalysisResult;

  } catch (e) {
    console.error("Visual analysis failed", e);
    return fallback;
  }
};

export const generateHealthTip = async (reason: string, patientName: string = ""): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Drink plenty of water and rest well!";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are Dr. Rao. Give a "Insider Recovery Hack" for ${patientName} who visited for "${reason}". 
      Philosophy: Give value first. Make it sound like a secret only for VIP patients. 
      Keep it short (Max 25 words).`,
      config: { maxOutputTokens: 60 }
    });
    return response.text?.trim() || "Rest well and stay hydrated!";
  } catch (e) {
    return "Wishing you a speedy recovery!";
  }
};

export const getFollowUpRecommendation = async (reason: string): Promise<FollowUpRecommendation> => {
  const ai = getAiClient();
  const fallback = { duration: "1 month", reason: "routine check-up" };
  
  if (!ai) return fallback;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `For an ENT patient visiting for "${reason}", suggest a follow-up timeline. Output JSON only.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            duration: { type: Type.STRING },
            reason: { type: Type.STRING },
            aiRationale: { type: Type.STRING }
          },
          required: ["duration", "reason"]
        }
      }
    });

    const text = response.text;
    if (!text) return fallback;
    return JSON.parse(text) as FollowUpRecommendation;
  } catch (e) {
    return fallback;
  }
};
