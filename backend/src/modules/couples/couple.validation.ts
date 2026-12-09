import { z } from 'zod';

export const sendPairingRequestSchema = z.object({
  body: z.object({
    inviteCode: z.string().min(4).max(20),
    relationshipStartDate: z.string().datetime().optional(),
  }),
});

export const respondPairingSchema = z.object({
  params: z.object({
    requestId: z.string().min(10),
  }),
  body: z.object({
    action: z.enum(['accept', 'reject']),
  }),
});

export const updateCoupleDatesSchema = z.object({
  body: z.object({
    relationshipStartDate: z.string().datetime().optional(),
    anniversaryDate: z.string().datetime().optional(),
    nickname: z.string().max(60).optional(),
  }),
});

export const unpairSchema = z.object({
  body: z.object({
    confirm: z.literal(true),
  }),
});
