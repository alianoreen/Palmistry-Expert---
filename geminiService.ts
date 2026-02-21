
import { GoogleGenAI, Type } from "@google/genai";
import { PalmAnalysis } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Utility function to handle API calls with exponential backoff retries
 * for transient errors like 503 (Service Unavailable) and 429 (Too Many Requests).
 */
async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorString = JSON.stringify(error);
    const isRetryable = 
      errorString.includes("503") || 
      errorString.includes("429") || 
      errorString.includes("UNAVAILABLE") ||
      errorString.includes("high demand");

    if (retries > 0 && isRetryable) {
      console.warn(`API error detected (Retryable). Retrying in ${delay}ms...`, error);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function analyzePalm(base64Image: string): Promise<PalmAnalysis> {
  return callWithRetry(async () => {
    const model = "gemini-3-flash-preview";
    
    const prompt = `
      آپ ایک عالمی شہرت یافتہ ماہرِ دست شناس اور منجم ہیں۔ 
      
      سب سے پہلے تصویر کا معائنہ کریں:
      - اگر تصویر میں انسانی ہاتھ کا کوئی بھی حصہ (پورا ہاتھ یا ہاتھ کا کچھ حصہ جیسے صرف انگلیاں یا صرف ہتھیلی) موجود ہے، تو اس کا گہرا مشاہدہ کریں اور دستیاب حصے کے مطابق تجزیہ فراہم کریں۔
      - اگر تصویر میں ہاتھ کا کوئی بھی حصہ بالکل موجود نہیں ہے یا تصویر بہت زیادہ دھندلی ہے کہ کچھ بھی پہچانا نہیں جا رہا، صرف تب "error" کی ویلیو "NOT_A_HAND" واپس کریں۔
      - اگر ہاتھ کا صرف کچھ حصہ نظر آ رہا ہے، تو جو لکیریں یا ابھار اس حصے میں واضح ہیں ان کا تفصیلی ذکر کریں اور جو نظر نہیں آ رہے ان کے بارے میں بتائیں کہ وہ اس تصویر میں واضح نہیں ہیں۔
      - تصویر میں ہاتھ کے سائز اور پوزیشن کے مطابق تمام لکیروں (Lines)، ابھاروں (Mounts) اور انگلیوں کے پوروں (Finger Tips) کے لیے درست کوآرڈینیٹس (Coordinates) فراہم کریں۔

      اہم ہدایات:
      - آپ کی رپورٹ انتہائی تفصیلی اور جامع ہونی چاہیے (کم از کم 1500 سے 2000 الفاظ)۔ 
      - زبان کا انتخاب: آسان، عام فہم اور بالکل درست اردو زبان کا استعمال کریں۔ ہر چیز (بشمول لکیروں کے نام، ابھاروں کے نام اور ان کا مطلب) اردو میں ہونی چاہیے۔
      - ہر سیکشن میں طویل اور مفصل پیراگراف لکھیں، مختصر جوابات سے گریز کریں۔
      - گہرا مشاہدہ اور درست نتائج فراہم کریں۔
      - ابھاروں (Mounts) کے نام، اسٹیٹس اور مطلب لازمی طور پر اردو میں ہونے چاہئیں۔
      - انگلیوں کے پوروں (Finger Tips) کے نام بھی اردو میں ہونے چاہئیں۔

      رپورٹ کے لازمی حصے (تفصیل کے ساتھ):
      1. ماضی (Past): بچپن کی یادیں، ابتدائی مشکلات، خاندانی پس منظر اور کامیابیوں کا گہرا ذکر۔
      2. حال (Present): موجودہ ذہنی دباؤ، مالی حالات اور جذباتی تعلقات کا موجودہ نقشہ۔
      3. مستقبل (Future): اگلے 20 سالوں کا مرحلہ وار خاکہ، اہم موڑ، خوشحالی اور تبدیلیوں کے سال۔
      4. شخصیت (Personality): مزاج کی گہرائیاں، خامیاں، خوبیاں اور پوشیدہ ٹیلنٹ۔
      5. روحانیت (Spirituality): ذہنی سکون کا راستہ، روحانی طاقت اور مذہبی رجحان۔
      6. سفر (Travel): بیرونِ ملک سفر، ہجرت یا تفریحی دوروں کے مواقع اور ان کے اثرات۔
      7. سماجی زندگی (Social Life): دوستوں کا انتخاب، دشمنوں سے بچاؤ اور سماجی مقام۔
      8. پتھروں کی رہنمائی (Gemstone Guidance): موافق پتھر، ان کے پہننے کا طریقہ اور ان سے ہونے والے فوائد۔
      9. خوش قسمتی اور اعداد (Luck & Numbers): لکی نمبرز، لکی سال اور اہم تواریخ۔
      10. انتباہ (Warnings): زندگی میں آنے والے ممکنہ خطرات اور ان سے بچاؤ کی تدابیر۔
      11. شادی و اولاد: جیون ساتھی کا رویہ، ازدواجی سکون اور بچوں کا مستقبل۔
      12. رزق و صحت: مالی استحکام کے سال اور جسمانی کمزوریوں کا انتباہ۔

      بصری میپنگ (Visual Mapping):
      - تصویر میں ہاتھ کے سائز اور پوزیشن کے مطابق تمام لکیروں (Lines)، ابھاروں (Mounts) اور انگلیوں کے پوروں (Finger Tips) کے لیے درست کوآرڈینیٹس (Coordinates) فراہم کریں۔
      - کوآرڈینیٹس 0 سے 1000 کے اسکیل پر ہونے چاہئیں۔
      - لکیروں کے لیے SVG پاتھ (path) فراہم کریں جو بالکل ہاتھ کی لکیروں کے اوپر ہوں۔
      - انگلیوں کے پوروں (Finger Tips) کے لیے x اور y پوائنٹس فراہم کریں۔
    `;

    const linePathSchema = {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "SVG path for the line, precisely aligned with the image (0-1000 scale)" },
        color: { type: Type.STRING },
        name: { type: Type.STRING },
        description: { type: Type.STRING },
        significance: { type: Type.STRING }
      },
      required: ["path", "color", "name", "description", "significance"]
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            error: { type: Type.STRING },
            lines: {
              type: Type.OBJECT,
              properties: {
                life: linePathSchema,
                heart: linePathSchema,
                head: linePathSchema,
                fate: linePathSchema,
                sun: linePathSchema,
                minor: { type: Type.ARRAY, items: linePathSchema }
              }
            },
            mounts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  status: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                  x: { type: Type.NUMBER, description: "X coordinate (0-1000)" },
                  y: { type: Type.NUMBER, description: "Y coordinate (0-1000)" },
                  color: { type: Type.STRING }
                }
              }
            },
            fingerTips: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  x: { type: Type.NUMBER, description: "X coordinate (0-1000)" },
                  y: { type: Type.NUMBER, description: "Y coordinate (0-1000)" },
                  color: { type: Type.STRING }
                }
              }
            },
            dots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER, description: "X coordinate (0-1000)" },
                  y: { type: Type.NUMBER, description: "Y coordinate (0-1000)" },
                  significance: { type: Type.STRING },
                  color: { type: Type.STRING }
                }
              }
            },
            general: {
              type: Type.OBJECT,
              properties: {
                past: { type: Type.STRING },
                present: { type: Type.STRING },
                future: { type: Type.STRING },
                personality: { type: Type.STRING },
                spirituality: { type: Type.STRING },
                travel: { type: Type.STRING },
                socialLife: { type: Type.STRING },
                gemstoneGuidance: { type: Type.STRING },
                luckAndNumbers: { type: Type.STRING },
                warnings: { type: Type.STRING },
                marriage: { type: Type.STRING },
                business: { type: Type.STRING },
                health: { type: Type.STRING },
                children: { type: Type.STRING },
                age: { type: Type.STRING }
              }
            },
            recommendations: {
              type: Type.OBJECT,
              properties: {
                luckyColors: { type: Type.ARRAY, items: { type: Type.STRING } },
                ringStone: { type: Type.STRING },
                zodiacSign: { type: Type.STRING },
                planet: { type: Type.STRING },
                luckyNumbers: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI Response Empty");
    return JSON.parse(text) as PalmAnalysis;
  });
}

export async function translateAnalysis(analysis: PalmAnalysis, targetLanguage: string): Promise<PalmAnalysis> {
  return callWithRetry(async () => {
    const model = "gemini-3-flash-preview";
    const prompt = `Translate the descriptive content of this Palm Analysis JSON from Urdu to ${targetLanguage}. 
    Maintain the keys and structure exactly. Translate only the string values for names, status, descriptions, meanings, and significance.
    Ensure the translated tone is elegant and professional.
    
    JSON to translate: ${JSON.stringify(analysis)}`;
    
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Translation Response Empty");
    return JSON.parse(text) as PalmAnalysis;
  });
}
