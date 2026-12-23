import { notFound } from "next/navigation";

// Any unknown path under /tr or /sq renders the localized 404 inside the layout. Nothing may be awaited before
// notFound(): only an answer known while the page is prebuilt keeps the status 404 (later it would be 200).
export default function CatchAll() {
  notFound();
}
