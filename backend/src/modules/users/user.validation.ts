import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    displayName: z.string().min(2).max(50).optional(),
    username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).optional(),
    bio: z.string().max(240).optional(),
    avatarUrl: z.string().url().or(z.string().startsWith('/uploads/')).optional(),
  }),
});

export const updatePreferencesSchema = z.object({
  body: z.object({
    theme: z.enum(['light', 'dark', 'system']).optional(),
    notifications: z
      .object({
        messages: z.boolean().optional(),
        calls: z.boolean().optional(),
        games: z.boolean().optional(),
        anniversary: z.boolean().optional(),
      })
      .optional(),
  }),
});

export const registerFcmSchema = z.object({
  body: z.object({
    token: z.string().min(10),
  }),
});
