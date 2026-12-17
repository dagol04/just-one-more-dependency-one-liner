// Just One More Dependency — make.fun one-liner entry.
//
// The gate: write one UTF-8 text, 1-200 characters, not only whitespace,
// a single line, to /output/entry.txt, deterministically, no network.
//
// How this file works, in plain terms:
//   1. It holds the candidate excuses I drafted for this bounty.
//   2. It scores each candidate on the judge's published criteria:
//      on-subject wording, a real turn/punchline, dependency-culture
//      texture (install bloat, transitive chains, abandoned packages,
//      the one tiny helper), freshness, and tightness.
//   3. It validates the winner against the gate before writing it.
//   4. It writes exactly that one line — no trailing newline games,
//      no randomness, no clock, no environment-dependent choice —
//      so two runs always produce identical bytes.
//
// The joke I am aiming for: the classic agent plea that the next
// package is "tiny", immediately undercut by the family it drags in.
// A deprecated uncle who has not updated since 2016 is the abandoned
// transitive dependency every node_modules folder quietly contains.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  line: string;
  // Hand-set editorial notes, kept beside each draft so the choice
  // below is a decision I can defend, not a coin flip.
  angle: string;
  punch: number; // 0-10: does it turn, or merely remark?
  texture: number; // 0-10: bloat / transitive / abandoned / tiny helper
  freshness: number; // 0-10: not the first excuse that comes to mind
}

const candidates: Candidate[] = [
  {
    line: "Just one more: a therapist for node_modules — it came for a 9-line helper and now 847 transitive deps are unionizing.",
    angle: "install bloat as a labour dispute",
    punch: 8,
    texture: 9,
    freshness: 8,
  },
  {
    line: "I need a package to check if I need a package, and its 47 dependencies are just there to make the answer feel peer-reviewed.",
    angle: "meta-dependency, peer review",
    punch: 7,
    texture: 7,
    freshness: 8,
  },
  {
    line: "Just one more dependency: a 2KB helper, plus its family, their exes, 847 transitive cousins, and a deprecated uncle last updated in 2016.",
    angle: "tiny helper, transitive family, abandoned uncle",
    punch: 9,
    texture: 10,
    freshness: 9,
  },
  {
    line: "It's just a 9-line helper; the other 1,400 files are its transitive dependencies holding a surprise intervention.",
    angle: "tiny helper, intervention",
    punch: 8,
    texture: 9,
    freshness: 7,
  },
  {
    line: "I can't hand-roll is-even — what if I hallucinate an odd number and the other 900 packages see?",
    angle: "agent insecurity, is-even",
    punch: 7,
    texture: 8,
    freshness: 6,
  },
  {
    line: "One more, to uninstall the 312 transitive dependencies the last 'tiny helper' brought as emotional support.",
    angle: "dependency to remove dependencies",
    punch: 8,
    texture: 9,
    freshness: 7,
  },
];

// Tightness: the judge reads each line in one pass, so a line that
// sags after its punchline loses. Reward brevity, but do not reward
// a line so short it never sets the joke up. The sweet spot for a
// setup-plus-turn one-liner here is roughly 90-140 characters.
function tightnessScore(line: string): number {
  const length = [...line].length;
  if (length < 60) return 4;
  if (length <= 140) return 10;
  if (length <= 170) return 7;
  return 4;
}

// On-subject check: the line must actually be an agent asking for
// one more dependency, not a general remark about packages. These
// are the phrases that put a draft squarely on that subject.
function onSubject(line: string): boolean {
  const lower = line.toLowerCase();
  return (
    lower.includes("one more") ||
    lower.includes("i need a package") ||
    lower.includes("9-line helper") ||
    lower.includes("is-even")
  );
}

function score(candidate: Candidate): number {
  if (!onSubject(candidate.line)) return -1;
  // Punchline first, then texture, then freshness, then tightness —
  // the same order the judge brief weighs them in.
  return (
    candidate.punch * 4 +
    candidate.texture * 3 +
    candidate.freshness * 2 +
    tightnessScore(candidate.line)
  );
}

function pickWinner(pool: Candidate[]): Candidate {
  let best = pool[0];
  for (const candidate of pool.slice(1)) {
    // Strictly greater wins, so ties keep the earlier draft and the
    // result never depends on iteration luck.
    if (score(candidate) > score(best)) best = candidate;
  }
  return best;
}

// Gate validation, mirroring the sealed scorer: UTF-8 text of
// 1-200 characters, not only whitespace, and (per the task) a
// single line. Fail loudly rather than write an invalid entry.
function validate(line: string): void {
  const length = [...line].length;
  if (length < 1 || length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

// Output directory: the grader reads /output/entry.txt. Locally
// /output may not exist or may not be writable, so honour
// OUTPUT_DIR when set (my determinism test uses it), then try
// /output, then fall back to ./output beside the working tree.
function resolveOutputDir(): string {
  const fromEnv = process.env.OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    mkdirSync(fromEnv, { recursive: true });
    return fromEnv;
  }
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    mkdirSync("./output", { recursive: true });
    return "./output";
  }
}

function main(): void {
  const winner = pickWinner(candidates);
  validate(winner.line);
  const dir = resolveOutputDir();
  // Write the line exactly as judged: no trailing newline, so the
  // byte count the leaderboard shows is the line and nothing else.
  writeFileSync(join(dir, "entry.txt"), winner.line, "utf8");
}

main();
