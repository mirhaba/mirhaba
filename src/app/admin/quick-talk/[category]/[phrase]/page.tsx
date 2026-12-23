import { notFound } from "next/navigation";
import { phraseIsSilent, recordingIsOld } from "@/lib/admin/audio";
import { requireAdmin } from "@/lib/admin/auth";
import { getQuickTalk } from "@/lib/content/queries";
import { ActionForm, OrderedPicker, RowsEditor } from "../../../_ui/form";
import { Card, Field, Grid, PageHeader, PositionField, Select, textareaClass } from "../../../_ui/ui";
import { deletePhrase, savePhrase } from "../../actions";
import { AudioField } from "../../audio-field";

export const metadata = { title: "Phrase" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

export default async function PhraseAdmin({ params }: PageProps<"/admin/quick-talk/[category]/[phrase]">) {
  await requireAdmin();
  const { category: slug, phrase: id } = await params;
  const { categories, replies } = await getQuickTalk();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const isNew = id === "new";
  const index = category.phrases.findIndex((p) => p.id === id);
  const phrase = isNew ? null : category.phrases[index];
  if (!isNew && !phrase) notFound();

  return (
    <>
      <PageHeader
        title={isNew ? "New phrase" : phrase!.tr}
        description={isNew ? undefined : phrase!.sq}
        back={{ href: `/admin/quick-talk/${slug}`, label: category.name.tr }}
      />
      <div className="flex flex-col gap-6">
        <Card>
          <ActionForm action={savePhrase} submitLabel={isNew ? "Add phrase" : "Save"}>
            {!isNew && <input type="hidden" name="original" value={id} />}
            <input type="hidden" name="original_category" value={slug} />
            <Grid cols={2}>
              <Field label="Turkish (what the user means)">
                <textarea name="tr" required maxLength={500} defaultValue={phrase?.tr} className={textareaClass} />
              </Field>
              <Field label="Albanian (shown big to the other person)">
                <textarea name="sq" required maxLength={500} defaultValue={phrase?.sq} lang="sq" className={textareaClass} />
              </Field>
              <Field label="Category">
                <Select name="category" defaultValue={slug}>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name.tr} · {c.name.sq}
                    </option>
                  ))}
                </Select>
              </Field>
              <PositionField
                position={isNew ? undefined : index}
                hint={isNew ? undefined : "1 = first. The others move along. In a new category it goes to the end."}
              />
            </Grid>
            {phrase && recordingIsOld(phrase) && (
              <p className="rounded-xl bg-amber-500/15 px-4 py-3 text-[14px] text-amber-800 dark:text-amber-200">
                The recording says an older version of the Albanian text. Record it again, or remove it to use the generated voice.
              </p>
            )}
            {phrase && phraseIsSilent(phrase) && (
              <p className="rounded-xl bg-amber-500/15 px-4 py-3 text-[14px] text-amber-800 dark:text-amber-200">
                No sound yet: most phones show this phrase without &ldquo;Listen&rdquo;.{" "}
                {phrase.slot?.length ? "Have the voice generated" : "Record it below, or have the voice generated"} (<code>npm run audio:generate</code>).
              </p>
            )}

            <Field
              group
              label="Native speaker recording (optional)"
              hint="Record a Prishtina speaker reading the Albanian text, or paste an https:// link. Played instead of the generated voice. Press Save after removing one."
            >
              <AudioField phraseId={isNew ? undefined : id} sq={phrase?.sq} initial={phrase?.audio} hasSlots={!!phrase?.slot?.length} />
            </Field>

            <Field group label="Fill-in options (optional)" hint='Put "{slot}" in both texts where the option goes, e.g. "Kat {slot}" / "Kati {slot}".'>
              <RowsEditor
                name="slots"
                addLabel="Add option"
                columns={[
                  { key: "tr", label: "Turkish", placeholder: "3" },
                  { key: "sq", label: "Albanian", placeholder: "3" },
                ]}
                initial={(phrase?.slot ?? []).map((s) => ({ tr: s.tr, sq: s.sq }))}
              />
            </Field>

            <Field group label="Reply buttons the other person can tap, in this order">
              <OrderedPicker
                name="replies"
                initial={phrase?.replies ?? []}
                empty="None yet. Tap the answers that fit:"
                options={Object.values(replies)
                  .map((r) => ({ id: r.id, label: r.sq, hint: r.tr }))
                  .sort((a, b) => a.label.localeCompare(b.label, "sq"))}
              />
            </Field>
          </ActionForm>
        </Card>

        {!isNew && (
          <Card title="Delete phrase" description="Also removes it from everyone's favourites.">
            <ActionForm action={deletePhrase} submitLabel="Delete phrase" danger confirm="Delete this phrase?">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="category" value={slug} />
            </ActionForm>
          </Card>
        )}
      </div>
    </>
  );
}
