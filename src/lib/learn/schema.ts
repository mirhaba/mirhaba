import "server-only";
import { z } from "zod";
import type { Snapshot } from "./merge";

// What a phone may send to the Learn sync (validated on the server only, so zod never ships in the
// Learn and dashboard bundles).
const lessonSnapSchema = z.object({
  slug: z.string().min(1).max(80),
  bestScore: z.number().int().min(0).max(100),
  attempts: z.number().int().min(0).max(100_000),
  completedAt: z.number().int().min(0),
});

const itemSnapSchema = z.object({
  itemId: z.string().min(1).max(80),
  correct: z.number().int().min(0).max(1_000_000),
  wrong: z.number().int().min(0).max(1_000_000),
  intervalDays: z.number().int().min(1).max(365),
  dueAt: z.number().int().min(0),
  lastSeen: z.number().int().min(0),
  wrongSession: z.string().max(200).optional(),
});

const streakSnapSchema = z.object({
  current: z.number().int().min(0).max(100_000),
  longest: z.number().int().min(0).max(100_000),
  lastDay: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
});

export const snapshotSchema: z.ZodType<Snapshot> = z.object({
  lessons: z.array(lessonSnapSchema).max(1000),
  items: z.array(itemSnapSchema).max(10_000),
  streak: streakSnapSchema,
});
