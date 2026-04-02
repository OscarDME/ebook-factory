/**
 * gemini.js — Con rotación de API keys + Pollinations AI para imágenes
 * 
 * API KEYS en .env:
 *   GEMINI_KEY_1=AIza...
 *   GEMINI_KEY_2=AIza...
 *   GEMINI_KEY_3=AIza...
 *   ...hasta GEMINI_KEY_20
 *   
 *   Fallback: GEMINI_API_KEY=AIza... (si no hay múltiples)
 * 
 * IMÁGENES: Usa Pollinations AI (gratis, sin API key, sin límites)
 */

import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

// ============================================================
// ROTACIÓN DE API KEYS
// ============================================================
const API_KEYS = [];
for (let i = 1; i <= 20; i++) {
  const key = process.env[`GEMINI_KEY_${i}`];
  if (key) API_KEYS.push(key);
}
if (API_KEYS.length === 0 && process.env.GEMINI_API_KEY) {
  API_KEYS.push(process.env.GEMINI_API_KEY);
}
if (API_KEYS.length === 0) {
  console.error("❌ No hay API keys. Pon GEMINI_KEY_1...GEMINI_KEY_6 o GEMINI_API_KEY en .env");
  process.exit(1);
}

let keyIndex = 0;

function getNextKey() {
  const key = API_KEYS[keyIndex % API_KEYS.length];
  keyIndex++;
  return key;
}

export function getClient() {
  return new GoogleGenAI({ apiKey: getNextKey() });
}

console.log(`🔑 Gemini: ${API_KEYS.length} API keys cargadas`);

// ============================================================
// GENERATE TEXT (con rotación automática)
// ============================================================
export async function generateText(model, prompt) {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });
  return response.text;
}

// ============================================================
// GENERATE IMAGE — Nano Banana (gemini-2.5-flash-image)
// Más barato, tier gratis disponible, confirmado en docs oficiales
// https://ai.google.dev/gemini-api/docs/image-generation
// ============================================================
const imgDelay = (ms) => new Promise(r => setTimeout(r, ms));

export async function generateImage(prompt) {
  const MAX_RETRIES = 5;
  let lastErr;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const ai = getClient();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: `Generate a food photo: ${prompt}. No text, no watermark.`,
        config: {
          responseModalities: ["TEXT", "IMAGE"],
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const imagePart = parts.find(p => p.inlineData || p.inline_data);
      if (!imagePart) throw new Error("No image in response");

      const base64 = imagePart.inlineData?.data || imagePart.inline_data?.data;
      if (!base64) throw new Error("Empty image data");

      return Buffer.from(base64, "base64");
    } catch (err) {
      lastErr = err;
      const msg = (err.message || "").slice(0, 80);
      if (attempt < MAX_RETRIES) {
        console.warn(`   ⏳ Img ${attempt}/${MAX_RETRIES}: ${msg}`);
        await imgDelay(attempt * 3000);
      }
    }
  }
  throw lastErr;
}