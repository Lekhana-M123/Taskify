// src/ai/ai-task-creation.ts
'use server';

/**
 * @fileOverview AI-powered task creation flow.
 *
 * This file defines a Genkit flow that converts natural language input into a structured task object
 * with fields like title, description, deadline, and priority.
 *
 * @interface AIPoweredTaskCreationInput - Defines the input schema for the AI task creation flow.
 * @interface AIPoweredTaskCreationOutput - Defines the output schema for the AI task creation flow.
 * @function createAITask - The main function to trigger the AI task creation flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the AI task creation flow
const AIPoweredTaskCreationInputSchema = z.object({
  taskDescription: z
    .string()
    .describe(
      'A detailed description of the task to be created.  The more detail the better.'
    ),
});
export type AIPoweredTaskCreationInput = z.infer<typeof AIPoweredTaskCreationInputSchema>;

// Define the output schema for the AI task creation flow
const AIPoweredTaskCreationOutputSchema = z.object({
  title: z.string().describe('The title of the task.'),
  description: z.string().describe('A more detailed description of the task.'),
  deadline: z.string().describe('The deadline for the task (ISO date string).'),
  priority: z
    .enum(['high', 'medium', 'low'])
    .describe('The priority of the task.'),
});
export type AIPoweredTaskCreationOutput = z.infer<typeof AIPoweredTaskCreationOutputSchema>;

// Define the main function to trigger the AI task creation flow
export async function createAITask(
  input: AIPoweredTaskCreationInput
): Promise<AIPoweredTaskCreationOutput> {
  return aiTaskCreationFlow(input);
}

// Define the prompt for the AI task creation flow
const aiTaskCreationPrompt = ai.definePrompt({
  name: 'aiTaskCreationPrompt',
  input: {schema: AIPoweredTaskCreationInputSchema},
  output: {schema: AIPoweredTaskCreationOutputSchema},
  prompt: `You are a task creation AI agent.  You will take a description of a task, and output a structured task object with the following fields:

- title: A short title for the task.
- description: A more detailed description of the task.
- deadline: The deadline for the task (ISO date string).
- priority: The priority of the task (high, medium, or low).

Here is the task description:

{{taskDescription}}
`,
});

// Define the Genkit flow for AI task creation
const aiTaskCreationFlow = ai.defineFlow(
  {
    name: 'aiTaskCreationFlow',
    inputSchema: AIPoweredTaskCreationInputSchema,
    outputSchema: AIPoweredTaskCreationOutputSchema,
  },
  async input => {
    const {output} = await aiTaskCreationPrompt(input);
    return output!;
  }
);
