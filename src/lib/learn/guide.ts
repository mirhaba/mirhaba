// The grammar page of a lesson ("Kural" / "Rregulla"): plain text with a few marks, so it can be edited in the admin.
//
//   ## Heading
//   Text, with **bold** for the forms that matter.
//   - list item
//   | Table | head |          the first row is the head
//   | cell  | cell |
//   > example sentence = its translation
//   ! tip
//
// Parsed into plain data (never HTML), so nothing typed in the admin can run as code.

export type GuideBlock =
  | { kind: "heading" | "text" | "tip"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "examples"; items: { text: string; meaning: string }[] };

const cells = (line: string) => line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function parseGuide(source: string): GuideBlock[] {
  const blocks: GuideBlock[] = [];
  let open: GuideBlock | null = null; // the list, table or examples the next line may still belong to
  const push = (block: GuideBlock) => {
    blocks.push(block);
    open = block;
  };
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    const last = open as GuideBlock | null;
    if (!line) open = null;
    else if (line.startsWith("## ")) push({ kind: "heading", text: line.slice(3).trim() });
    else if (line.startsWith("! ")) push({ kind: "tip", text: line.slice(2).trim() });
    else if (line.startsWith("- ")) {
      if (last?.kind === "list") last.items.push(line.slice(2).trim());
      else push({ kind: "list", items: [line.slice(2).trim()] });
    } else if (line.startsWith("|")) {
      if (last?.kind === "table") last.rows.push(cells(line));
      else push({ kind: "table", head: cells(line), rows: [] });
    } else if (line.startsWith("> ")) {
      const [text, ...meaning] = line.slice(2).split(" = ");
      const item = { text: text.trim(), meaning: meaning.join(" = ").trim() };
      if (last?.kind === "examples") last.items.push(item);
      else push({ kind: "examples", items: [item] });
    } else push({ kind: "text", text: line });
  }
  return blocks;
}

/** "a **b** c" → [["a ", false], ["b", true], [" c", false]] */
export function boldParts(text: string): [text: string, bold: boolean][] {
  return text
    .split(/\*\*(.+?)\*\*/)
    .map((part, i): [string, boolean] => [part, i % 2 === 1])
    .filter(([part]) => part);
}
