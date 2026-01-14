
import { GoogleGenAI } from "@google/genai";

export const extractPlateNumber = async (base64Image: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1],
            },
          },
          {
            text: "Extract only the license plate number from this image. If multiple plates are visible, pick the most prominent one. Return only the plate number text, no other words.",
          },
        ],
      },
      config: {
        temperature: 0.1,
      }
    });

    return response.text?.trim() || "تعذر قراءة الرقم";
  } catch (error) {
    console.error("Error extracting plate number:", error);
    throw new Error("فشل في استخراج رقم اللوحة");
  }
};
