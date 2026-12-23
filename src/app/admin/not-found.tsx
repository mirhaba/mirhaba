import Link from "next/link";

// Shown inside the admin layout for a page or item that doesn't exist (any more). People who aren't admins
// never get here: the layout answers them first.
export default function AdminNotFound() {
  return (
    <div className="rounded-2xl bg-surface p-8 text-center shadow-card ring-1 ring-hairline">
      <h1 className="text-[22px] font-bold">Not found</h1>
      <p className="mt-1 text-[15px] text-muted">This page or item doesn&apos;t exist. It may have been deleted. Pick a section from the menu to go on.</p>
      <Link href="/admin" className="mt-5 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[15px] font-semibold text-on-accent hover:bg-accent-pressed">
        Back to the overview
      </Link>
    </div>
  );
}
