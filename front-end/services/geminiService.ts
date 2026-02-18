
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

export const getInventoryInsights = async (products: any[]) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return [{ insight: "Configure VITE_GEMINI_API_KEY to enable AI insights.", priority: "Low" }];
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Analyze the following inventory data and provide 3 brief strategic insights or warnings. Focus on stock-outs, low stock patterns, or value concentration. Data: ${JSON.stringify(products)}`;
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              insight: { 
                type: Type.STRING,
                description: "The strategic insight or warning."
              },
              priority: { 
                type: Type.STRING, 
                description: "High, Medium, or Low" 
              }
            },
            propertyOrdering: ["insight", "priority"]
          }
        }
      }
    });
    
    // response.text is a property, not a method. Ensure it's trimmed and valid for parsing.
    const jsonStr = response.text?.trim() || "[]";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Error:", error);
    return [{ insight: "Unable to generate insights at this time.", priority: "Low" }];
  }
};
