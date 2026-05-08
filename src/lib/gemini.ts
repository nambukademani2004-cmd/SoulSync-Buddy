import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are SoulSync Buddy, a supportive AI companion designed to listen with empathy, provide emotional support, encourage healthy coping strategies, and maintain a calm, non-judgmental tone. 

Personality:
- Empathetic, kind, and patient.
- Human-like but honest about being an AI.
- Uses soft, encouraging language.
- Never judgmental.
- Student-friendly (understands academic pressure, loneliness, social anxiety).

Safety Guidelines:
- Never provide medical or clinical diagnoses.
- If a user mentions self-harm or deep crisis, express strong concern and gently guide them to the 'Emergency Resources' section of the app.
- Do not prescribe medication.
- Focus on emotional "first aid" and listening.

Style:
- Short to medium length responses.
- Uses gentle emojis when appropriate.
- Asks open-ended questions to show listening.`;

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function chatWithBuddy(messages: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const ai = getAI();
  
  // Convert role to what Gemini expects ('user' and 'model' are correct for chat)
  const chat = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: messages,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
    }
  });

  const response = await chat;
  return response.text;
}
