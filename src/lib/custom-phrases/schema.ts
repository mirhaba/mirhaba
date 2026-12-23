import "server-only";
import { z } from "zod";
import { MAX_PHRASE_CHARS, MAX_SYNC_ROWS, type CustomPhrase } from "./merge";

// What a phone may send to the own-phrases sync (validated on the server only, so zod never ships
// in the Quick Talk bundle).
const customPhraseSchema: z.ZodType<CustomPhrase> = z.object({
  id: z.uuid(),
  tr: z.string().max(MAX_PHRASE_CHARS),
  sq: z.string().max(MAX_PHRASE_CHARS),
  updatedAt: z.number().int().min(0),
  deleted: z.boolean(),
});
export const customPhrasesSchema = z.array(customPhraseSchema).max(MAX_SYNC_ROWS);
