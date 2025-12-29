
import { GoogleGenAI } from "@google/genai";

export async function performOCR(base64Image: string, mimeType: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    請提取此圖片中的所有文字。
    規則：
    1. 保持原始排版，如果圖片中有表格，請使用 Markdown 表格格式。
    2. 如果文字是手寫的，請盡力辨識。
    3. 如果包含公式或符號，請準確提取。
    4. 不要添加任何開場白或解釋，只返回識別到的內容。
    5. 如果圖片中沒有文字，請回傳 "未在圖片中偵測到文字"。
  `;

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: mimeType,
    },
  };

  const textPart = {
    text: prompt
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, textPart] },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("模型未返回任何結果");
    }
    return resultText;
  } catch (error) {
    console.error("OCR Service Error:", error);
    throw error;
  }
}
