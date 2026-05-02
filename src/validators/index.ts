import { z } from 'zod';

export const projectIdSchema = z.string().min(1, 'Project ID is required');
export const userIdSchema = z.string().min(1, 'User ID is required');

export const chatRequestSchema = z.object({
  projectId: z.string().min(1),
  conversationId: z.string().min(1),
  message: z.string().min(1, 'Message cannot be empty')
});

export const projectUpdateSchema = z.object({
  integrations: z.object({
    shopify: z.boolean(),
    crm: z.boolean()
  })
});

export const dashboardQuerySchema = z.object({
  slug: z.string().min(1),
  userId: z.string().min(1)
});
