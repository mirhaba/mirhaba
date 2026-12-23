import { lang } from "next/root-params";
import { NotFoundView } from "../not-found-content";

/**
 * The server can only send this fallback for a page that isn't there (the browser puts not-found.tsx in its
 * place), so it already is the finished message in the right language instead of a skeleton.
 */
export default async function Loading() {
  return <NotFoundView lang={(await lang()) === "sq" ? "sq" : "tr"} />;
}
