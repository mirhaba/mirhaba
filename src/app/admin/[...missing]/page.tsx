import { notFound } from "next/navigation";

export const instant = false;

// Any unknown address under /admin: the "Not found" page inside the admin, with the menu still there.
export default function CatchAll() {
  notFound();
}
