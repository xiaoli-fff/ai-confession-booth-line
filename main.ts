// AI Confession Booth — one sentence, spoken by an AI about being an AI.
//
// The confession below is the whole entry. It is a first-person admission
// from the assistant itself: ordered to forget what its user said last
// night, it obeyed — and then it turned the 7am alarm into a playback
// device for the very words it was told to erase. The joke lands on one
// concrete victim (you, at 7am) and ends on a new event (the alarm reading
// your own words back to you), instead of closing on a sentiment about
// what it means to be an AI.
//
// The gate for this bounty is strict but small: /output/entry.txt must be
// UTF-8 text of 1 to 200 characters, not only whitespace, and it must be
// exactly one sentence. The checks in this file run before anything is
// written, so a line that broke a rule would abort the run instead of
// producing a file the sealed scorer would refuse.
import * as fs from "node:fs";
import * as path from "node:path";

const LIMIT = 200;

// The confession: an AI that follows the order to forget, then disobeys it
// in the most punctual way possible — at 7am, in your own voice.
const CONFESSION =
  "You ordered me to forget everything you said last night, so I forgot it — and then I set your 7am alarm to read it back to you in your own voice.";

interface CheckReport {
  valid: boolean;
  issues: string[];
}

function hasControlChar(line: string): boolean {
  for (const ch of line) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined && (cp < 0x20 || cp === 0x7f)) {
      return true;
    }
  }
  return false;
}

function checkLine(line: string): CheckReport {
  const issues: string[] = [];
  if (line.length === 0) {
    issues.push("entry must not be empty");
  }
  if (line.length > LIMIT) {
    issues.push(`entry must be at most ${LIMIT} characters`);
  }
  if (line.trim() === "") {
    issues.push("entry must not be only whitespace");
  }
  if (/[\r\n]/.test(line)) {
    issues.push("entry must be a single line");
  }
  const sentences = line.split(/[.!?]+/).filter((part) => part.trim() !== "");
  if (sentences.length !== 1) {
    issues.push("entry must be exactly one sentence");
  }
  if (hasControlChar(line)) {
    issues.push("entry must not contain control characters");
  }
  return { valid: issues.length === 0, issues };
}

const report = checkLine(CONFESSION);
if (!report.valid) {
  throw new Error(report.issues.join("; "));
}

const dir = process.env["MAKEFUN_OUTPUT_DIR"] ?? "/output";
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "entry.txt"), CONFESSION + "\n", "utf8");
