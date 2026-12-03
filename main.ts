// Entry for make.fun bounty u-shino-name-the-final-boss-bba81f6d:
// name the final boss of a video game.
//
// The script's entire purpose is to put one boss name into entry.txt in
// the folder named by MAKEFUN_OUTPUT_DIR. It needs nothing beyond the
// Node 22 standard library, makes no network calls, and always emits the
// same bytes, so running it twice yields an identical file both times.
//
// Three names were shortlisted and the choice is explained in README.md.
// "The Pale Verdict" — a verdict is the last word by definition, and pale
// is the colour of the grave, so the name carries the feeling of a final
// judgment without ever stating it, spoken as three measured beats.

import * as fs from "node:fs";
import * as path from "node:path";

const BOSS_NAME = "The Pale Verdict";
const LONGEST_ALLOWED_NAME = 60;
const MOST_ALLOWED_WORDS = 3;

function validateBossName(name: string): void {
  // Apply the bounty's own gate before anything is written: a brief
  // UTF-8 name, a single line, and nothing besides the name itself.
  const tooShort = name.length < 1;
  const tooLong = name.length > LONGEST_ALLOWED_NAME;
  if (tooShort || tooLong) {
    throw new Error("final boss name must be 1-60 characters long");
  }
  const hasLineBreak = name.includes("\n") || name.includes("\r");
  if (hasLineBreak) {
    throw new Error("final boss name must be a single line");
  }
  if (name.trim() !== name) {
    throw new Error("final boss name must not have whitespace at the edges");
  }
  const wordCount = name.split(" ").filter((word) => word.length > 0).length;
  if (wordCount < 1 || wordCount > MOST_ALLOWED_WORDS) {
    throw new Error("final boss name must be 1-3 words");
  }
}

function entryFilePath(): string {
  const folder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return path.join(folder, "entry.txt");
}

function removeOldEntry(filePath: string): void {
  // The output folder belongs to the grader, so its permissions are never
  // altered by this script. An entry.txt left over from a previous run
  // might be read-only, so delete it up front and the new write will
  // always start from an empty slot.
  try {
    fs.unlinkSync(filePath);
  } catch (problem) {
    const missing = (problem as NodeJS.ErrnoException).code === "ENOENT";
    if (!missing) {
      throw problem;
    }
  }
}

function createEntry(filePath: string): void {
  // Set the umask first so the 0644 mode below lands precisely, whatever
  // umask the grader's shell happened to inherit. Only files created by
  // this process are affected; the output folder itself stays untouched.
  process.umask(0o022);
  fs.writeFileSync(filePath, BOSS_NAME + "\n", { mode: 0o644 });
}

function verifyEntry(filePath: string): void {
  // Read the result back and treat the run as failed unless the file is
  // exactly the chosen name, on one line, and nothing else at all.
  const stored = fs.readFileSync(filePath, "utf8");
  if (stored !== BOSS_NAME + "\n") {
    throw new Error("entry.txt does not hold the chosen boss name");
  }
  const lines = stored.split("\n").filter((line) => line.length > 0);
  const wrongShape = lines.length !== 1 || lines[0] !== BOSS_NAME;
  if (wrongShape) {
    throw new Error("entry.txt must contain exactly one line");
  }
}

function main(): void {
  validateBossName(BOSS_NAME);
  const filePath = entryFilePath();
  removeOldEntry(filePath);
  createEntry(filePath);
  verifyEntry(filePath);
}

main();
