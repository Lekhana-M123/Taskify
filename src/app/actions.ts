"use server";

import { createAITask } from '@/ai/ai-task-creation';
import { taskSchema } from '@/lib/schemas';
import { SerializableTask } from '@/lib/types';
import { z } from 'zod';

const inputSchema = z.string().min(1, { message: 'Prompt cannot be empty' });

export async function generateTaskAction(
  prompt: string
): Promise<
  | { success: true; data: z.infer<typeof taskSchema> }
  | { success: false; error: string }
> {
  const validatedInput = inputSchema.safeParse(prompt);

  if (!validatedInput.success) {
    return {
      success: false,
      error: validatedInput.error.format()._errors.join(', '),
    };
  }

  try {
    const result = await createAITask({
      taskDescription: validatedInput.data,
    });

    // Convert priority: "low" → "Low"
    const formattedResult = {
      ...result,
      priority: (result.priority.charAt(0).toUpperCase() +
        result.priority.slice(1)) as 'Low' | 'Medium' | 'High',
    };

    return { success: true, data: formattedResult };
  } catch (error: any) {
    console.error('Error running taskifier flow:', error);
    return {
      success: false,
      error: 'Failed to generate task from AI. Please try again.',
    };
  }
}

export async function analyzeTasksAction(tasks: SerializableTask[]) {
  if (!tasks || tasks.length === 0) {
    return { success: false, error: 'No tasks to analyze.' };
  }

  try {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;

    const highPriority = tasks.filter((t) => t.priority === 'High').length;
    const mediumPriority = tasks.filter((t) => t.priority === 'Medium').length;
    const lowPriority = tasks.filter((t) => t.priority === 'Low').length;

    // ✔ Plain text summary — no markdown, no symbols
    const summary =
"Task Overview:\n" +
"Total tasks: " + total + "\n" +
"Pending: " + pending + "\n" +
"In Progress: " + inProgress + "\n" +
"High Priority: " + highPriority + "\n\n" +
"Suggestions:\n" +
"Focus on your high-priority tasks.\n" +
"Move one pending task into progress.";



    return { success: true, data: summary };
  } catch (error: any) {
    console.error('Error running task analysis flow:', error);
    return {
      success: false,
      error: 'Failed to analyze tasks. Please try again.',
    };
  }
}
