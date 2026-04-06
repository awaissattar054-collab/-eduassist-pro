import { GoogleGenAI } from "@google/genai";
import { getStudents } from "./db";

const apiKey = process.env.GEMINI_API_KEY;

export const getGeminiResponse = async (message: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) => {
  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3-flash-preview";
  
  const students = getStudents();
  const studentContext = JSON.stringify(students, null, 2);

  const response = await ai.models.generateContent({
    model,
    contents: [
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: "user", parts: [{ text: message }] }
    ],
    config: {
        systemInstruction: `You are EduAssist AI, a professional school assistant. 
        You have access to the following real-time student database:
        ${studentContext}
        
        When asked about students, fees, or attendance, use this data to provide accurate answers.
        If a student is not in the list, inform the user politely.
        Always maintain a professional, helpful, and concise tone.
        Use Markdown for formatting tables or lists if needed.`
    }
  });

  return response.text || "I'm sorry, I couldn't process that request.";
};

