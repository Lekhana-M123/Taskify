"use server";

/**
 * @fileOverview A simple flow for analyzing a list of tasks WITHOUT calling Gemini.
 */

import { z } from 'zod';

const TaskAnalysisInputSchema = z.array(z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  deadline: z.string().nullable(),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['Pending', 'In Progress']),
  createdAt: z.string().nullable(),
}));

const TaskAnalysisOutputSchema = z
  .string()
  .describe(
    "A concise, insightful, and encouraging summary of the user's tasks. Use markdown for formatting, like bolding and lists."
  );

// ⚠️ Note: We are NOT using Genkit / ai.generate here anymore.
// Instead, we export a plain async function you can call from actions.ts
// or you can keep the same name if already imported.

export async function taskAnalysisFlow(tasks: z.infer<typeof TaskAnalysisInputSchema>) {
  // Handle empty / null task list safely
  if (!tasks || tasks.length === 0) {
    return "No tasks yet — add a task to get a smart summary 😊";
  }

  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'Pending').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const highPriority = tasks.filter((t) => t.priority === 'High').length;

  // Simple local analysis string (markdown)
  const summary = `
 🔍 Task Overview

- Total tasks:${total}
- Pending: ${pending}
- In progress: ${inProgress}
-High priority: ${highPriority}

 ✅ Suggestions

- Focus first on your high-priority tasks.
- Move at least one pending task to In Progress.
- Try to clear small, quick tasks to build momentum.

You're doing great — keep going one task at a time! 💪
`.trim();

  // This matches TaskAnalysisOutputSchema (string)
  return summary;
}
