
import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().describe('The title of the task.'),
  description: z.string().describe('A detailed description of the task.'),
  priority: z.enum(['Low', 'Medium', 'High']).describe('The priority of the task.'),
  deadline: z.string().describe("The deadline for when the task is due, in ISO 8601 format.").nullable(),
});
