import { requireAdmin } from "@/lib/admin/auth";
import { contentNotImported } from "@/lib/admin/data";
import { getQuickTalk } from "@/lib/content/queries";
import { normalizeForSearch } from "@/lib/text";
import { ActionForm } from "../_ui/form";
import { Badge, Card, LinkList, PageHeader, SearchForm } from "../_ui/ui";
import { NotImported } from "../_ui/not-imported";
import { saveCategory } from "./actions";
import { CategoryFields } from "./fields";

export const metadata = { title: "Quick Talk" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

export default async function QuickTalkAdmin({ searchParams }: PageProps<"/admin/quick-talk">) {
  await requireAdmin();
  const { q = "" } = (await searchParams) as { q?: string };
  const [{ categories, replies }, empty] = await Promise.all([getQuickTalk(), contentNotImported("phrase_categories")]);
  const needle = normalizeForSearch(q);
  const found = needle
    ? categories.flatMap((c) => c.phrases.filter((p) => normalizeForSearch(`${p.tr} ${p.sq} ${p.sqKosovo ?? ""} ${p.sqGheg ?? ""} ${p.id}`).includes(needle)).map((p) => ({ c, p })))
    : [];

  return (
    <>
      <PageHeader
        title="Quick Talk"
        description="Categories and ready-made phrases on the home screen. Open a category to edit its phrases."
      />
      {empty && <NotImported />}
      <SearchForm placeholder="Search all phrases" defaultValue={q} />
      {needle && (
        <div className="mb-6">
          <p className="mb-2 text-[13px] text-muted">
            {found.length} {found.length === 1 ? "phrase" : "phrases"} found
          </p>
          <LinkList
            empty="No phrase matches."
            items={found.map(({ c, p }) => ({ href: `/admin/quick-talk/${c.slug}/${p.id}`, title: p.tr, subtitle: [p.sq, p.sqGheg && `Gheg: ${p.sqGheg}`, p.sqKosovo && `Prishtina: ${p.sqKosovo}`].filter(Boolean).join(" · "), meta: <Badge>{c.name.tr}</Badge> }))}
          />
        </div>
      )}
      <div className="flex flex-col gap-6">
        <LinkList
          empty="No categories yet."
          items={categories.map((c) => ({
            href: `/admin/quick-talk/${c.slug}`,
            title: `${c.name.tr} · ${c.name.sq}`,
            subtitle: `${c.phrases.length} phrases · /${c.slug}`,
            meta: c.basic ? <Badge tone="good">Offline basics</Badge> : undefined,
          }))}
        />
        <LinkList
          empty=""
          items={[{ href: "/admin/quick-talk/replies", title: "Reply buttons", subtitle: `${Object.keys(replies).length} answers the other person can tap (Po, Jo, Prit pak…)` }]}
        />
        <Card title="New category">
          <ActionForm action={saveCategory} submitLabel="Create category">
            <CategoryFields />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
