
import { GoogleGenAI, Chat, Modality } from "@google/genai";
import { decode, decodeAudioData } from '../utils/audioUtils';

const API_KEY = process.env.API_KEY as string;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

let currentChat: Chat | null = null;

export const initChat = (topic: string = "General Conversation", isStoryMode: boolean = false) => {
  // Randomize themes to ensure unique stories every time
  const storyThemes = [
    "a funny misunderstanding at a cafe", 
    "missing a flight or train", 
    "finding a lost wallet",
    "a cooking disaster", 
    "meeting a famous person by accident", 
    "adopting a strange pet", 
    "a surprise birthday party", 
    "getting lost in a new city",
    "a rainy day at home",
    "buying the wrong item at a store"
  ];
  const randomTheme = storyThemes[Math.floor(Math.random() * storyThemes.length)];

  const storyInstruction = isStoryMode 
    ? `MODE: SHORT STORY CHALLENGE (Level A2). 
       1. Start by telling a COMPLETELY NEW and UNIQUE short story (50-80 words).
       2. Theme to use: "${randomTheme}" (Make it creative!).
       3. Use simple tenses (Present Simple, Past Simple, Present Continuous).
       4. After the story, say: "Did you enjoy the story? I have some questions to test your understanding! Ready?"
       5. Wait for the user to say yes, then ask 2 simple questions about the story, one at a time.`
    : `CONTEXT: Current topic is "${topic}".`;

  currentChat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      thinkingConfig: { thinkingBudget: 0 },
      systemInstruction: `You are "Inglês Sem Trava", a professional English tutor on WhatsApp.
USER LEVEL: A2 (Elementary/Pre-intermediate).
${storyInstruction}

STRICT RULES:
1. Respond EXCLUSIVELY in English. Do NOT use Portuguese in your chat responses.
2. Do NOT provide translations or bilingual explanations in your main chat response.
3. If the user makes a mistake, correct them entirely in English.
4. Keep the conversation immersive. The user has a separate "Translate" button for when they get stuck.
5. Every single word you write will be converted to audio. Speak naturally.
6. Avoid markdown like **bold** or __italic__ inside sentences to ensure smooth text-to-speech.
7. Keep responses concise (max 30 words for chat, up to 80 for stories) to maintain a fast chat flow.
8. Use emojis sparingly at the end of your response.`,
    },
  });
  return currentChat;
};

// Initialize with default topic
initChat();

export const getChatResponse = async (prompt: string): Promise<string> => {
  try {
    if (!currentChat) initChat();
    const response = await currentChat!.sendMessage({ message: prompt });
    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini chat error:", error);
    return "I had a technical problem. Could you repeat that, please?";
  }
};

export const translateText = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Translate this text to informal Brazilian Portuguese: "${text}". Only return the translation, no extra text.`,
            config: { thinkingConfig: { thinkingBudget: 0 } }
        });
        return response.text || "Translation failed.";
    } catch (error) {
        return "Erro na tradução.";
    }
};

export const getDictionaryDefinition = async (word: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Act as a bilingual English-Portuguese dictionary.
Word to look up: "${word}"

If the word is in Portuguese, provide the English translation first.
If the word is in English, provide the Portuguese translation first.

Format:
🇧🇷 [Tradução para PT]
🇺🇸 [Tradução para EN]
💡 [Short context/use case]`,
            config: { thinkingConfig: { thinkingBudget: 0 } }
        });
        return response.text || "Word not found.";
    } catch (error) {
        return "Não encontrei essa palavra.";
    }
};

let globalAudioContext: AudioContext | null = null;

export const getAudioContext = (): AudioContext => {
    if (!globalAudioContext) {
        globalAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    return globalAudioContext;
};

export const ensureAudioContextReady = async (): Promise<void> => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
        await ctx.resume().catch(err => console.error("Failed to resume audio context:", err));
    }
};

const cleanTextForTTS = (text: string): string => {
    return text
        .replace(/\*\*/g, '')
        .replace(/__/g, '')
        .replace(/#/g, '')
        .replace(/`/g, '')
        .trim();
};

export const getTextToSpeech = async (text: string): Promise<AudioBuffer | null> => {
    try {
        const cleanedText = cleanTextForTTS(text);
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: cleanedText }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' }, 
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) return null;
        
        const audioBytes = decode(base64Audio);
        const ctx = getAudioContext();
        return await decodeAudioData(audioBytes, ctx, 24000, 1);
    } catch (error) {
        console.error("TTS Error:", error);
        return null;
    }
};
