"use server";

import { crossModalRetrieval } from "@/ai/flows/cross-modal-retrieval";
import { generateAnswer } from "@/ai/flows/ai-powered-answer-generation";
import type { QueryResult } from "@/lib/types";
import {ai} from '@/ai/genkit';
import {z} from 'zod';

const DiagramGenerationInputSchema = z.object({
  query: z.string(),
});

const DiagramGenerationOutputSchema = z.object({
    isRelevant: z.boolean().describe("Whether a diagram is relevant to the query."),
    prompt: z.string().describe("The prompt to use for image generation. Should be a short, descriptive prompt for a diagram or technical illustration. e.g. 'A block diagram of a capacitor circuit'"),
});

const diagramPrompt = ai.definePrompt({
  name: 'diagramPrompt',
  input: {schema: DiagramGenerationInputSchema},
  output: {schema: DiagramGenerationOutputSchema},
  prompt: `You are an assistant that determines if a technical diagram would be helpful to answer a user's query.
  If a diagram is relevant, you will generate a prompt for an image generation model to create that diagram.
  If not, you will indicate that a diagram is not relevant.

  Query: {{{query}}}
  `,
});


export async function handleQuery(
  queryText: string,
  queryImage?: File,
  queryAudio?: File
): Promise<QueryResult | { error: string }> {
  try {
    if (!queryText && !queryImage && !queryAudio) {
      return { error: "Query cannot be empty. Please provide text, an image, or an audio file." };
    }

    const retrievalInput = { queryText: queryText || "" };
    const retrievalResult = await crossModalRetrieval(retrievalInput);
    const context = retrievalResult.results.join("\n");

    const answerResponse = await generateAnswer({
      query: queryText,
      context,
    });
    
    let diagramUrl: string | undefined = undefined;

    try {
        const { output } = await diagramPrompt({ query: queryText });
        if (output?.isRelevant && output.prompt) {
            console.log("Generating diagram with prompt:", output.prompt);
            const {media} = await ai.generate({
                prompt: `A clean, modern technical diagram with a minimalist aesthetic. ${output.prompt}`,
                model: 'googleai/imagen-4.0-fast-generate-001',
            });
            diagramUrl = media.url;
        }
    } catch(e) {
        console.error("Diagram generation failed", e);
        // Non-fatal, continue without a diagram
    }

    const answer = answerResponse.answer;
    
    // This is a placeholder for real citation logic.
    // In a real app, you'd parse the LLM response to extract and format citations.
    const result: QueryResult = {
      answer: answer || "I'm sorry, I couldn't find an answer to that. I'm still learning!",
      diagramUrl,
      citations: [
        {
          id: "cite-1",
          sourceId: "Doc A",
          sourceType: "text",
          details: "Doc A, Page 1, Lines 12-15",
          preview: "The primary capacitor requires a recalibration sequence every 48 hours to prevent system degradation. This is a critical maintenance task that must be performed by certified personnel.",
        },
        {
          id: "cite-2",
          sourceId: "Img 4",
          sourceType: "image",
          details: "Img 4, Capacitor Diagram",
          preview: "https://picsum.photos/seed/101/600/400",
        },
        {
            id: "cite-3",
            sourceId: "Audio 1",
            sourceType: "audio",
            details: "Audio 1, Timestamp 0:05-0:12",
            preview: "This is a placeholder for an audio file URL.",
        }
      ],
    };

    return result;

  } catch (e) {
    console.error(e);
    return { error: "An unexpected error occurred while processing your query." };
  }
}
