
import { GoogleGenAI, Modality, GenerateContentResponse } from '@google/genai';
import { VoiceOption, Emotion, emotionPrompts } from '../types';

let ai: GoogleGenAI | null = null;
const getAi = () => {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};


export const generateTtsAudio = async (
  script: string,
  voice: VoiceOption,
  emotion: Emotion
): Promise<string | null> => {
  try {
    const aiInstance = getAi();
    const prompt = `${emotionPrompts[emotion]} "${script}"`;
    const response = await aiInstance.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error('Error generating TTS audio:', error);
    return null;
  }
};


export const analyzeScriptWithThinking = async (
  currentScript: string,
  userPrompt: string
): Promise<string> => {
  try {
    const aiInstance = getAi();
    const fullPrompt = `Contexto: Roteiro de comercial de áudio.
Roteiro atual: "${currentScript}"
Tarefa do usuário: "${userPrompt}"
---
Execute a tarefa solicitada no roteiro. Retorne apenas o roteiro modificado ou a análise solicitada, sem texto adicional.`;

    const response: GenerateContentResponse = await aiInstance.models.generateContent({
      model: "gemini-2.5-pro",
      contents: fullPrompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    return response.text;
  } catch (error) {
    console.error('Error analyzing script with thinking mode:', error);
    return "Ocorreu um erro ao analisar o roteiro. Por favor, tente novamente.";
  }
};
