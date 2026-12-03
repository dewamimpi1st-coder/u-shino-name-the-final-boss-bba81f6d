// Name the Final Boss
// make.fun bounty: u-shino-name-the-final-boss-bba81f6d
// Writes exactly one name — the name of a video game's final boss —
// to $MAKEFUN_OUTPUT_DIR/entry.txt. Node 22 stdlib only, no network,
// fully deterministic: the same name on every run.
//
// The name, chosen from three drafted candidates (see README.md):
// "The Pale Verdict". A verdict is final by definition, and pale is the
// colour of the dead — so the name says "last judgment" without ever
// explaining itself, and it lands as a three-beat phrase when spoken aloud.

import * as fs from "node:fs";
import * as path from "node:path";

const NAME: string = "The Pale Verdict";

function main(): void {
  // Gate, mirroring the competition's own rule: the entry text must be
  // UTF-8, 1-60 characters, one name and nothing else.
  if (NAME.length < 1 || NAME.length > 60) {
    throw new Error("boss name must be 1-60 characters");
  }
  if (NAME.includes("\n") || NAME.includes("\r")) {
    throw new Error("boss name must be a single line");
  }
  if (NAME.trim() !== NAME) {
    throw new Error("boss name must not have leading or trailing whitespace");
  }
  const words: string[] = NAME.split(" ");
  if (words.length < 1 || words.length > 3) {
    throw new Error("boss name must be 1-3 words");
  }

  const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outPath: string = path.join(outDir, "entry.txt");

  // The output directory belongs to the grader; never chmod it or anything
  // in it. If a previous run left a read-only entry.txt behind, remove it
  // first so the fresh write can land.
  try {
    fs.unlinkSync(outPath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw err;
  }

  // Pin the process umask so the 0644 creation mode below lands exactly,
  // whatever umask the grader's shell inherited. This only affects files
  // this process creates; it never touches the output directory itself.
  process.umask(0o022);

  // Single line, LF-terminated, written with mode 0644 at creation.
  fs.writeFileSync(outPath, NAME + "\n", { mode: 0o644 });

  // Read-back verification: the file must hold exactly the chosen name,
  // one line and nothing else, or the run is not a success.
  const written: string = fs.readFileSync(outPath, "utf8");
  if (written !== NAME + "\n") {
    throw new Error("entry.txt does not match the chosen name");
  }
  const lines: string[] = written.split("\n").filter((l: string) => l.length > 0);
  if (lines.length !== 1 || lines[0] !== NAME) {
    throw new Error("entry.txt must contain exactly one line");
  }
}

main();
