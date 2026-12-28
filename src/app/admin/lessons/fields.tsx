import { TRACK_ICON_KEYS, type Track } from "@/lib/content/model";
import { Field, Grid, inputClass, PositionField, Select, textareaClass } from "../_ui/ui";

export function TrackFields({ track, position }: { track?: Track; position?: number }) {
  return (
    <>
      {track && <input type="hidden" name="original" value={track.slug} />}
      <Grid cols={2}>
        <Field label="Turkish title">
          <input name="title_tr" required defaultValue={track?.title.tr} className={inputClass} />
        </Field>
        <Field label="Albanian title">
          <input name="title_sq" required defaultValue={track?.title.sq} className={inputClass} />
        </Field>
        <Field label="Description, Turkish" hint="Shown in both courses (learn Albanian, learn Turkish), so don't name one language.">
          <textarea name="description_tr" defaultValue={track?.description.tr} className={textareaClass} />
        </Field>
        <Field label="Description, Albanian">
          <textarea name="description_sq" defaultValue={track?.description.sq} className={textareaClass} />
        </Field>
        {!track && (
          <Field label="Slug (can't change later)" hint="a-z, 0-9, -">
            <input name="slug" required pattern="[a-z0-9\-]{1,80}" className={inputClass} />
          </Field>
        )}
        <Field label="Icon">
          <Select name="icon" defaultValue={track?.icon ?? "message"}>
            {TRACK_ICON_KEYS.map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </Select>
        </Field>
        <PositionField position={position} />
      </Grid>
    </>
  );
}

export function UnitFields({
  tracks,
  trackSlug,
  unit,
  position,
}: {
  tracks: Track[];
  trackSlug: string;
  unit?: Track["units"][number];
  position?: number;
}) {
  return (
    <>
      {unit && <input type="hidden" name="original" value={unit.slug} />}
      {unit && <input type="hidden" name="original_track" value={trackSlug} />}
      <Grid cols={2}>
        <Field label="Turkish title">
          <input name="title_tr" required defaultValue={unit?.title.tr} className={inputClass} />
        </Field>
        <Field label="Albanian title">
          <input name="title_sq" required defaultValue={unit?.title.sq} className={inputClass} />
        </Field>
        {!unit && (
          <Field label="Slug (can't change later)" hint="a-z, 0-9, -">
            <input name="slug" required pattern="[a-z0-9\-]{1,80}" className={inputClass} />
          </Field>
        )}
        <Field label="Track">
          <Select name="track" defaultValue={trackSlug}>
            {tracks.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title.tr}
              </option>
            ))}
          </Select>
        </Field>
        <PositionField position={position} hint={unit && "1 = first. The others move along. In a new track it goes to the end."} />
        <label className="flex items-center gap-2 self-end pb-2 text-[15px]">
          <input type="checkbox" name="is_free" defaultChecked={unit?.isFree ?? true} className="h-5 w-5 accent-[var(--accent)]" />
          Free (unticked = Premium only)
        </label>
      </Grid>
    </>
  );
}
