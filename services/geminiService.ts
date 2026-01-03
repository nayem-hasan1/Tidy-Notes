
import { GoogleGenAI, Type } from "@google/genai";
import { Note, NoteCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function tidyUpNote(content: string): Promise<{ title: string; content: string; category: NoteCategory; tags: string[] }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an expert personal assistant. I will give you a messy note. 
      Analyze the content and:
      1. Provide a better, concise title.
      2. Format the content into a cleaner, more readable version (use bullet points or markdown if helpful).
      3. Suggest one of these categories: Work, School, Personal, Ideas, To-Do.
      4. Suggest 2-3 relevant tags.

      Note content: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            category: { type: Type.STRING },
            tags: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "content", "category", "tags"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return {
      title: result.title,
      content: result.content,
      category: (result.category as NoteCategory) || NoteCategory.PERSONAL,
      tags: result.tags
    };
  } catch (error) {
    console.error("Error tidying up note:", error);
    throw error;
  }
}

export async function summarizeNote(note: Note): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a very brief 1-sentence summary of this note: "${note.title} - ${note.content}"`,
    });
    return response.text;
  } catch (error) {
    console.error("Error summarizing note:", error);
    return "Could not summarize.";
  }
}
