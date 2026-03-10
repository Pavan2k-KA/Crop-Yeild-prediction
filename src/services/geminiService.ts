import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { DiseaseResult, YieldPrediction, SensorData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function detectDisease(imageBase64: string): Promise<DiseaseResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this plant leaf image. 
  1. Identify the crop.
  2. Identify the disease (if any).
  3. Provide confidence score (0-1).
  4. Provide severity level (Low, Medium, High).
  5. Provide 3-4 actionable recommendations for the farmer.
  
  Return ONLY a JSON object in this format:
  {
    "crop": "string",
    "disease": "string",
    "confidence": number,
    "severity": "Low" | "Medium" | "High",
    "recommendations": ["string"]
  }`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: imageBase64.split(',')[1] || imageBase64
          }
        }
      ]
    }
  });

  try {
    const text = response.text || "{}";
    const cleanText = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Could not analyze image");
  }
}

export async function predictYield(crop: string, sensors: SensorData): Promise<YieldPrediction> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Predict the yield for ${crop} based on these current field conditions:
  Temperature: ${sensors.temperature.toFixed(1)}°C
  Humidity: ${sensors.humidity.toFixed(1)}%
  Soil Moisture: ${sensors.soilMoisture.toFixed(1)}%
  Soil pH: ${sensors.soilPh.toFixed(1)}
  
  Consider typical seasonal patterns and satellite-derived health indices (simulated).
  
  Return ONLY a JSON object in this format:
  {
    "crop": "string",
    "predictedYield": number,
    "factors": {
      "weather": "string",
      "soil": "string",
      "satellite": "string"
    },
    "confidence": number
  }`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: prompt
  });

  try {
    const text = response.text || "{}";
    const cleanText = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Could not predict yield");
  }
}
