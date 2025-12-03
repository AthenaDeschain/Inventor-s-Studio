import { GoogleGenAI, Type } from "@google/genai";
import { InventionContext, NoveltyReport, SimulationResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// 1. Refine Idea Logic
export const refineIdea = async (rawInput: string): Promise<InventionContext> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Analyze this invention idea and structure it into a technical concept: "${rawInput}". 
    Provide a catchy name, a clear one-line description, a visual description suitable for an artist, and initial technical specifications.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          visualDescription: { type: Type.STRING },
          technicalSpecs: { type: Type.STRING },
        },
        required: ['name', 'description', 'visualDescription', 'technicalSpecs'],
      },
    },
  });

  const data = JSON.parse(response.text || '{}');
  return {
    id: Date.now().toString(),
    name: data.name,
    description: data.description,
    visualDescription: data.visualDescription,
    technicalSpecs: data.technicalSpecs,
  };
};

// 2. Visual Generation Logic
export const generateBlueprint = async (visualDescription: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `A highly detailed technical blueprint sketch on blue paper with white lines, isometric view, schematic annotations: ${visualDescription}` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: '4:3',
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

// 3. Novelty/Patent Check Logic (Uses Search Grounding)
export const checkNovelty = async (invention: InventionContext): Promise<NoveltyReport> => {
  // We cannot use JSON schema with googleSearch, so we ask for specific formatting and parse text/extract chunks
  const prompt = `
    I have an invention idea: "${invention.name}: ${invention.description}".
    Technical specs: ${invention.technicalSpecs}.
    
    Search for existing patents, similar products, or prior art that might conflict with this idea.
    
    After searching, provide a report with:
    1. A novelty score from 0 to 100 (where 100 is completely unique).
    2. A boolean "isNovel" (true if score > 70).
    3. A detailed analysis text.
    
    Start your response with "SCORE: [number]" then "NOVEL: [true/false]". Then the analysis.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash', // Flash is good for search aggregation
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text || '';
  const scoreMatch = text.match(/SCORE:\s*(\d+)/);
  const novelMatch = text.match(/NOVEL:\s*(true|false)/i);
  
  const score = scoreMatch ? parseInt(scoreMatch[1]) : 50;
  const isNovel = novelMatch ? novelMatch[1].toLowerCase() === 'true' : false;

  // Extract grounding metadata for links
  const existingPatents = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
    .filter((chunk: any) => chunk.web?.uri)
    .map((chunk: any) => ({
      title: chunk.web?.title || 'Unknown Source',
      url: chunk.web?.uri || '#',
      summary: 'Related prior art found via Google Search.'
    }));

  return {
    isNovel,
    score,
    analysis: text.replace(/SCORE:.*\n?/, '').replace(/NOVEL:.*\n?/, '').trim(),
    existingPatents: existingPatents.slice(0, 5), // Top 5
  };
};

// 4. Simulation Logic (Uses Reasoning Model)
export const runSimulation = async (invention: InventionContext, scenario: string): Promise<SimulationResult> => {
  const prompt = `
    Act as a physics and engineering simulator. 
    Invention: ${invention.name}
    Specs: ${invention.technicalSpecs}
    
    Scenario to test: "${scenario}"
    
    Analyze the feasibility, durability, and cost-effectiveness.
    Return a JSON response.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // Use Pro for better reasoning
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          metrics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.NUMBER, description: "0 to 100" },
                status: { type: Type.STRING, enum: ['Critical', 'Warning', 'Stable', 'Optimal'] }
              }
            }
          },
          feedback: { type: Type.STRING },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

// 5. Patent Drafting
export const draftPatent = async (invention: InventionContext): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Write a provisional patent application for the following invention. Use standard patent structure (Abstract, Background, Summary, Detailed Description, Claims).
    
    Title: ${invention.name}
    Description: ${invention.description}
    Technical Details: ${invention.technicalSpecs}
    `,
  });
  return response.text || "Failed to generate patent draft.";
};