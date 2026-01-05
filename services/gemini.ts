
import { GoogleGenAI, Type } from "@google/genai";

// Use process.env.API_KEY directly as required by guidelines
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImage = async (prompt: string, isPro: boolean = false, aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1") => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = isPro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
  
  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio,
        imageSize: isPro ? "2K" : "1K"
      },
    },
  });

  if (response.candidates && response.candidates.length > 0) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("No image data received");
};

export const generateProjectStructure = async (prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a full design layout structure for: "${prompt}". 
    Return a JSON object matching this structure:
    {
      "name": "Generated Project Name",
      "backgroundColor": "#HEX",
      "elements": [
        {
          "type": "text",
          "content": "Headline text",
          "x": number, "y": number, "width": number, "height": number,
          "style": { "fontSize": number, "color": "#HEX", "fontWeight": "bold", "textAlign": "center" }
        }
      ]
    }
    Include at least 3 elements (Headline, Subheadline, and a decorative shape).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          backgroundColor: { type: Type.STRING },
          elements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                content: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
                style: {
                  type: Type.OBJECT,
                  properties: {
                    fontSize: { type: Type.NUMBER },
                    color: { type: Type.STRING },
                    backgroundColor: { type: Type.STRING },
                    fontWeight: { type: Type.STRING },
                    textAlign: { type: Type.STRING }
                  }
                }
              }
            }
          }
        },
        required: ["name", "backgroundColor", "elements"]
      }
    }
  });
  
  return JSON.parse(response.text || '{}');
};

export const generateMagicLayout = async (businessDescription: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Based on this description: "${businessDescription}", suggest a design layout. 
    Return a JSON object with a 'headline', 'subheadline', 'suggestedColor' (hex), and 'vibe' (string).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          subheadline: { type: Type.STRING },
          suggestedColor: { type: Type.STRING },
          vibe: { type: Type.STRING }
        },
        required: ["headline", "subheadline", "suggestedColor", "vibe"]
      }
    }
  });
  
  return JSON.parse(response.text || '{}');
};

export const generateCopySuggestions = async (context: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 5 catchy marketing headlines for: ${context}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  
  return JSON.parse(response.text || '[]');
};

export const generateVideo = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch video: ${response.statusText}`);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};
