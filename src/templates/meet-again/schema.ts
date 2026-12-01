import {z} from "zod";

export const MeetAgainSchema = z.object({
  id: z.string(),
  x: z.string(),
  maxAttempts: z.number().int().positive().optional(),
  copy: z.object({
    headline: z.string(),
    tipLabel: z.string(),
    targetLabel: z.string(),
    counter: z.string(),
    counterMet: z.string(),
    introFormula: z.string(),
    checkFormula: z.string(),
    punchline: z.string(),
  }),
  pacing: z.object({
    fps: z.union([z.literal(30), z.literal(60)]).optional(),
    seconds: z.number().positive().optional(),
    teachAttempts: z.number().int().positive().optional(),
    closeUps: z.number().int().positive().optional(),
  }).optional(),
  brand: z.object({lead: z.string(), tail: z.string()}),
});

export type MeetAgainSpec = z.infer<typeof MeetAgainSchema>;
