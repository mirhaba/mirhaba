"use server";

import { getEntitlement } from "@/lib/billing/entitlement";
import { indexLessons, type Item } from "@/lib/content/model";
import { getTracks } from "@/lib/content/queries";

/**
 * Words of Premium units for a Premium learner's review. The review page is public and the same for everyone,
 * so those words never ship with it; everyone else gets an empty list.
 */
export async function premiumReviewItems(ids: unknown): Promise<Item[]> {
  if (!Array.isArray(ids) || ids.length > 50) return [];
  const { premium } = await getEntitlement();
  if (!premium) return [];
  const wanted = new Set(ids.filter((id) => typeof id === "string"));
  return indexLessons(await getTracks())
    .lessonList.filter(({ unit }) => !unit.isFree)
    .flatMap(({ lesson }) => lesson.items)
    .filter((item) => wanted.has(item.id));
}
