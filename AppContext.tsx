import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getMarketInsights(marketData: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following cryptocurrency market data and provide a concise, futuristic market summary, sentiment analysis, and trend predictions for a professional trader dashboard. 
      
      Data: ${JSON.stringify(marketData)}
      
      Format the response as JSON with the following structure:
      {
        "summary": "string",
        "sentiment": "Bullish" | "Bearish" | "Neutral",
        "sentimentScore": number (0-100),
        "predictions": ["string", "string"],
        "whaleActivity": "string"
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            sentimentScore: { type: Type.NUMBER },
            predictions: { type: Type.ARRAY, items: { type: Type.STRING } },
            whaleActivity: { type: Type.STRING }
          },
          required: ["summary", "sentiment", "sentimentScore", "predictions", "whaleActivity"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Insights Error:", error);
    return {
      summary: "AI analysis offline. Market signals remain volatile.",
      sentiment: "Neutral",
      sentimentScore: 50,
      predictions: ["Volatility expected in major pairs", "Watch for whale accumulation"],
      whaleActivity: "Moderate activity detected in stablecoin inflows."
    };
  }
}
