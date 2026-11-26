import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve every path from this file's location, never from the cwd:
// the grader runs `node main.ts` from a different working directory.
const here = dirname(fileURLToPath(import.meta.url));
const entryPath = join(here, "entry.txt");

const raw = readFileSync(entryPath, "utf-8");
// The file ends with a single trailing newline; the entry itself is the
// content without it.
const entry = raw.replace(/\r?\n$/, "");

if (entry.length === 0 || entry.trim().length === 0) {
  console.error("entry is empty or whitespace-only");
  process.exit(1);
}

// The bounty wants exactly one line: reject embedded newlines too.
if (/[\r\n]/.test(entry)) {
  console.error("entry must be a single line");
  process.exit(1);
}

// Invisible control characters would be invisible in the entry but count
// toward the length gate, so reject them with the offending code point.
for (const ch of entry) {
  const cp = ch.codePointAt(0)!;
  if ((cp < 0x20 && cp !== 0x0a) || cp === 0x7f || cp === 0x200b || cp === 0x200c || cp === 0x200d || cp === 0xfeff) {
    console.error(`entry contains invisible control character U+${cp.toString(16).toUpperCase().padStart(4, "0")}`);
    process.exit(1);
  }
}

// Bounty gate: 1 to 199 characters. 200 or more is rejected.
if (entry.length >= 200) {
  console.error(`entry is ${entry.length} characters, over the 199-character limit`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), raw, "utf-8");
console.log(`wrote ${entry.length}-character entry to ${join(outDir, "entry.txt")}`);
