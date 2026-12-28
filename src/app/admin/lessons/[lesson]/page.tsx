import Link from "next/link";
import { notFound } from "next/navigation";
import { wordIsSilent } from "@/lib/admin/audio";
import { requireAdmin } from "@/lib/admin/auth";
import { getTracks } from "@/lib/content/queries";
import { ActionForm, RowsEditor } from "../../_ui/form";
import { Card, Field, Grid, inputClass, PageHeader, PositionField, Select, textareaClass } from "../../_ui/ui";
import { deleteLesson, saveLesson } from "../actions";

export const metadata = { title: "Lesson" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

export default async function LessonAdmin({ params, searchParams }: PageProps<"/admin/lessons/[lesson]">) {
  await requireAdmin();
  const { lesson: slug } = await params;
  const { unit: unitParam } = (await searchParams) as { unit?: string };
  const tracks = await getTracks();
  const units = tracks.flatMap((t) => t.units.map((u) => ({ ...u, track: t })));
  const isNew = slug === "new";
  const unit = isNew ? (units.find((u) => u.slug === unitParam) ?? units[0]) : units.find((u) => u.lessons.some((l) => l.slug === slug));
  const index = unit?.lessons.findIndex((l) => l.slug === slug) ?? -1;
  const lesson = isNew ? null : unit?.lessons[index];
  if (!unit || (!isNew && !lesson)) notFound();
  const silent = (lesson?.items ?? []).filter(wordIsSilent).map((i) => i.sq);

  return (
    <>
      <PageHeader
        title={isNew ? "New lesson" : lesson!.title.tr}
        description={`${unit.track.title.tr} → ${unit.title.tr}${unit.isFree ? "" : " (Premium)"}`}
        back={{ href: "/admin/lessons", label: "Lessons" }}
        actions={
          !isNew && (
            <Link href={`/tr/learn/${slug}`} target="_blank" className="text-[14px] font-medium text-accent-text">
              Try it on the site ↗
            </Link>
          )
        }
      />
      <div className="flex flex-col gap-6">
        <Card>
          <ActionForm action={saveLesson} submitLabel={isNew ? "Add lesson" : "Save"}>
            {!isNew && <input type="hidden" name="original" value={slug} />}
            {!isNew && <input type="hidden" name="original_unit" value={unit.slug} />}
            <Grid cols={2}>
              <Field label="Turkish title">
                <input name="title_tr" required defaultValue={lesson?.title.tr} className={inputClass} />
              </Field>
              <Field label="Albanian title">
                <input name="title_sq" required defaultValue={lesson?.title.sq} className={inputClass} />
              </Field>
              <Field label="Situation, Turkish" hint="The real-life moment it's for, e.g. “At the pharmacy”">
                <input name="situation_tr" defaultValue={lesson?.situation.tr} className={inputClass} />
              </Field>
              <Field label="Situation, Albanian">
                <input name="situation_sq" defaultValue={lesson?.situation.sq} className={inputClass} />
              </Field>
              {isNew && (
                <Field label="Slug (can't change later)" hint="a-z, 0-9, -  → /tr/learn/<slug>">
                  <input name="slug" required pattern="[a-z0-9\-]{1,80}" className={inputClass} />
                </Field>
              )}
              <Field label="Unit">
                <Select name="unit" defaultValue={unit.slug}>
                  {units.map((u) => (
                    <option key={u.slug} value={u.slug}>
                      {u.track.title.tr} → {u.title.tr}
                    </option>
                  ))}
                </Select>
              </Field>
              <PositionField
                position={isNew ? undefined : index}
                hint={isNew ? undefined : "1 = first. The others move along. In a new unit it goes to the end."}
              />
            </Grid>
            <details className="rounded-2xl bg-surface-2 px-4 py-3" open={!!lesson?.guide}>
              <summary className="cursor-pointer text-[15px] font-semibold">Grammar page (optional): shown before the exercises</summary>
              <p className="my-3 text-[14px] text-muted">
                Start a line with <code>##</code> for a heading, <code>-</code> for a list, <code>|</code> for a table row (the first one is the head),{" "}
                <code>&gt;</code> for an example (<code>&gt; Jam mirë. = İyiyim.</code>) or <code>!</code> for a tip. <code>**word**</code> is bold.
              </p>
              <Grid cols={2}>
                <Field label="Rules, in Turkish">
                  <textarea name="guide_tr" rows={16} maxLength={6000} defaultValue={lesson?.guide?.tr} className={`${textareaClass} min-h-80 font-mono text-[14px]`} />
                </Field>
                <Field label="Rules, in Albanian">
                  <textarea name="guide_sq" rows={16} maxLength={6000} defaultValue={lesson?.guide?.sq} className={`${textareaClass} min-h-80 font-mono text-[14px]`} />
                </Field>
              </Grid>
            </details>
            {silent.length > 0 && (
              <p className="rounded-xl bg-amber-500/15 px-4 py-3 text-[14px] text-amber-800 dark:text-amber-200">
                No sound yet for: {silent.join(", ")}. The voice is made with <code>npm run audio:generate</code>.
              </p>
            )}
            <Field group label="Words and phrases (at least 4)" hint="Leave the id empty for new words; it's created when you save. Don't change ids of existing words (learners' progress uses them).">
              <RowsEditor
                name="items"
                addLabel="Add word"
                columns={[
                  { key: "id", label: "Id", placeholder: "auto", width: "130px" },
                  { key: "sq", label: "Albanian", required: true },
                  { key: "tr", label: "Turkish", required: true },
                  { key: "note_tr", label: "Hint (TR, optional)" },
                  { key: "note_sq", label: "Hint (SQ, optional)" },
                ]}
                initial={(lesson?.items ?? []).map((i) => ({ id: i.id, sq: i.sq, tr: i.tr, note_tr: i.note?.tr ?? "", note_sq: i.note?.sq ?? "" }))}
              />
            </Field>
          </ActionForm>
        </Card>
        {!isNew && (
          <Card title="Delete lesson" description="Learners' scores for this lesson are deleted too.">
            <ActionForm action={deleteLesson} submitLabel="Delete lesson" danger confirm={`Delete "${lesson!.title.tr}"? This can't be undone.`}>
              <input type="hidden" name="slug" value={slug} />
            </ActionForm>
          </Card>
        )}
      </div>
    </>
  );
}
