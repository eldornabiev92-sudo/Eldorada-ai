
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";

export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; 
  const bitDepth = 16;
  const samples = buffer.getChannelData(0);
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const arrayBuffer = new ArrayBuffer(44 + samples.length * bytesPerSample);
  const view = new DataView(arrayBuffer);
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 32 + samples.length * bytesPerSample, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * bytesPerSample, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Blob([view], { type: 'audio/wav' });
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageSize = "1K" | "2K" | "4K";

export class GeminiService {
  private static async getAIInstance() {
    const customKey = localStorage.getItem('custom_gemini_key');
    const apiKey = (customKey && customKey.trim() !== '') ? customKey : process.env.API_KEY;
    return new GoogleGenAI({ apiKey });
  }

  private static async ensurePaidKey() {
    const customKey = localStorage.getItem('custom_gemini_key');
    if (customKey && customKey.trim() !== '') return; // Skip selector if custom key is provided

    // @ts-ignore
    if (window.aistudio) {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }
    }
  }

  static async generateTTS(text: string, voice: string = 'Kore') {
    try {
      const ai = await this.getAIInstance();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      });
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (err: any) { throw err; }
  }

  static async generateMultiSpeakerTTS(text: string, s1: string, s2: string, v1: string, v2: string) {
    try {
      const ai = await this.getAIInstance();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                { speaker: s1, voiceConfig: { prebuiltVoiceConfig: { voiceName: v1 } } },
                { speaker: s2, voiceConfig: { prebuiltVoiceConfig: { voiceName: v2 } } },
              ]
            }
          },
        },
      });
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (err: any) { throw err; }
  }

  static async generateImagePro(prompt: string, aspectRatio: AspectRatio, imageSize: ImageSize, useSearch: boolean) {
    await this.ensurePaidKey();
    const customKey = localStorage.getItem('custom_gemini_key');
    const apiKey = (customKey && customKey.trim() !== '') ? customKey : process.env.API_KEY;
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: { 
        imageConfig: { aspectRatio, imageSize },
        tools: useSearch ? [{ googleSearch: {} }] : undefined
      }
    });
    const part = response.candidates[0].content.parts.find(p => p.inlineData);
    if (!part) throw new Error("No image generated");
    return { url: `data:image/png;base64,${part.inlineData.data}`, base64: part.inlineData.data };
  }

  static async generateImageStandard(prompt: string, aspectRatio: AspectRatio) {
    const ai = await this.getAIInstance();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio } }
    });
    const part = response.candidates[0].content.parts.find(p => p.inlineData);
    if (!part) throw new Error("No image generated");
    return { url: `data:image/png;base64,${part.inlineData.data}`, base64: part.inlineData.data };
  }

  static async generateImageUltra(prompt: string, aspectRatio: AspectRatio) {
    const ai = await this.getAIInstance();
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: { numberOfImages: 1, aspectRatio: aspectRatio as any, outputMimeType: 'image/jpeg' },
    });
    const base64 = response.generatedImages[0].image.imageBytes;
    return { base64, url: `data:image/jpeg;base64,${base64}` };
  }

  static async editImage(base64: string, prompt: string) {
    const ai = await this.getAIInstance();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ inlineData: { data: base64, mimeType: 'image/png' } }, { text: prompt }],
      },
    });
    const part = response.candidates[0].content.parts.find(p => p.inlineData);
    if (!part) throw new Error("No edit generated");
    return { url: `data:image/png;base64,${part.inlineData.data}`, base64: part.inlineData.data };
  }

  static async generateVideoCinematic(prompt: string, aspectRatio: "16:9" | "9:16", onProgress: (m: string) => void, image?: any, resolution: "720p" | "1080p" = "1080p") {
    await this.ensurePaidKey();
    const customKey = localStorage.getItem('custom_gemini_key');
    const apiKey = (customKey && customKey.trim() !== '') ? customKey : process.env.API_KEY;
    const ai = new GoogleGenAI({ apiKey });
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: image ? { imageBytes: image.base64, mimeType: image.mimeType } : undefined,
      config: { numberOfVideos: 1, resolution, aspectRatio }
    });
    while (!operation.done) {
      onProgress("Neural stream synthesizing (Ultra 4K Mode)...");
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    const res = await fetch(`${uri}&key=${apiKey}`);
    const blob = await res.blob();
    return { url: URL.createObjectURL(blob), uri };
  }

  static async intelligenceSearch(query: string) {
    const ai = await this.getAIInstance();
    const response = await ai.models.generateContent({
       model: "gemini-3-flash-preview",
       contents: query,
       config: { tools: [{ googleSearch: {} }] },
    });
    return { text: response.text || '', chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
  }

  static async intelligenceMaps(query: string, location?: any) {
    const ai = await this.getAIInstance();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: location ? { retrievalConfig: { latLng: { latitude: location.lat, longitude: location.lng } } } : undefined
      },
    });
    return { text: response.text || '', chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
  }

  static async analyzeImage(base64: string, prompt: string) {
    const ai = await this.getAIInstance();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{ inlineData: { data: base64, mimeType: 'image/png' } }, { text: prompt }],
      },
    });
    return response.text;
  }

  static async generateAvatarVideoViaBackend({ persona_image, script, onProgress }: any) {
    await this.ensurePaidKey();
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: script,
      image: { imageBytes: persona_image, mimeType: 'image/png' },
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '9:16' }
    });
    while (!operation.done) {
      onProgress(0.5, "Synthesizing Biometrics...");
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    const res = await fetch(`${uri}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }
}
