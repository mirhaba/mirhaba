import { requireAdmin } from "@/lib/admin/auth";
import { ActionForm } from "../_ui/form";
import { Card, PageHeader } from "../_ui/ui";
import { importNew, importStarter } from "./actions";

export const metadata = { title: "Import content" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

export default async function ImportAdmin() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Import content" description="Copies the built-in phrases, dictionary words and lessons into the database so you can edit them here." />
      <div className="flex flex-col gap-6">
        <Card title="Add the new content (December 2026)" description="For a site that is in use. This is the one you want.">
          <ul className="mb-4 list-disc space-y-1 pl-5 text-[15px] text-muted">
            <li>Adds the alphabet and grammar courses, the Gheg course, the new topic lessons, dictionary words and Quick Talk phrases.</li>
            <li>Adds Gheg texts to the phrases you already have.</li>
            <li>Changes none of your texts, and nothing you deleted comes back.</li>
            <li>Takes up to a minute. If it stops halfway, press it again: it goes on where it stopped.</li>
          </ul>
          <ActionForm action={importNew} submitLabel="Add new content" confirm="Add the new phrases, words and lessons to the site?" />
        </Card>
        <Card title="Import everything" description="For an empty database.">
          <ul className="mb-4 list-disc space-y-1 pl-5 text-[15px] text-muted">
            <li>Only adds what&apos;s missing and fills empty fields. It never overwrites anything you edited.</li>
            <li>
              <strong>Starter words, phrases and lessons you deleted on purpose come back.</strong>
            </li>
          </ul>
          <ActionForm action={importStarter} submitLabel="Import everything" danger confirm="Import everything, including starter content that was deleted here?" />
        </Card>
      </div>
    </>
  );
}
