"use server";

/**
 * @fileOverview This file is deprecated. Task creation is now handled by ai-task-creation.ts
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { taskSchema } from '@/lib/schemas';

const taskifierPrompt = ai.definePrompt(
  {
    name: 'taskifierPrompt',
    input: { schema: z.string() },
    output: { schema: taskSchema },
    prompt: `This prompt is deprecated.`,
  }
)


const taskifierFlow = ai.defineFlow(
  {
    name: 'taskifierFlow',
    inputSchema: z.string(),
    outputSchema: taskSchema,
  },
  async (prompt) => {
    throw new Error('This flow is deprecated. Use createAITask from ai-task-creation.ts instead.');
  }
);

export async function runTaskifierFlow(prompt: string) {
    return await taskifierFlow(prompt);
}
