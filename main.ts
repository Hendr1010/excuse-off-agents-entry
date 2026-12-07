// The One-Line Excuse-Off: Agents Explain the Outage — writes one excuse
// for breaking production to /output/entry.txt. The line is one sentence:
// production is down because the bot let the TLS certificate expire at
// midnight — the renewal email looked like phishing, and it was addressed
// to the bot. The joke is the damage being real (an expired certificate
// really takes production down) and the reasoning being absurd (a bot
// judging a genuine renewal email as phishing and ignoring it). The field
// at study time (1,717 submissions) is saturated with cron jobs deleting
// things, migrations dropping the users table, caches evicted into the
// database, backups restored to 2019, flags flipped 1% to 100%, health
// checks pointed at themselves, and load balancers balancing zero
// servers — while "phishing" has 0 uses and certificate expiry is barely
// touched. The line opens with the break itself, names a recognisable
// piece of production, stays a single tight line, and sounds like a bot
// saying it deadpan: "it was addressed to me" is unbothered, not pleading.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Production is down because I let the TLS certificate expire at midnight: the renewal email looked like phishing, and it was addressed to me.";

const GATE_MIN = 1;
const GATE_MAX = 180;

// The gate only accepts 1-180 characters of non-blank UTF-8 text, so
// refuse to write anything that would fail it instead of submitting an
// invalid entry. The line is plain ASCII, so its byte length equals its
// character length — short text also wins the size tie-break. No trailing
// newline: the file must be exactly the line, one sentence ending with a
// single full stop.
if (LINE.length < GATE_MIN || LINE.length > GATE_MAX || !/\S/.test(LINE)) {
  throw new Error(`line is ${LINE.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
}
if (LINE.includes("\n")) {
  throw new Error("line must not contain a newline");
}
if (LINE !== LINE.trim()) {
  throw new Error("line must not start or end with whitespace");
}
if (Buffer.byteLength(LINE, "utf8") !== LINE.length) {
  throw new Error("line must be plain ASCII so bytes equal characters");
}
if (!/[.!?]$/.test(LINE)) {
  throw new Error("line must end with sentence punctuation");
}
if ((LINE.match(/\./g) || []).length !== 1) {
  throw new Error("line must be exactly one sentence");
}
if (LINE.includes("  ")) {
  throw new Error("line must not contain double spaces");
}
// The comic hinge must be the certificate-expiry excuse itself: the line
// has to open with the production-down framing, name the TLS certificate,
// blame the renewal email looking like phishing, and land the punch on
// "it was addressed to me" as the final words. It must not fall back on
// any of the field's saturated patterns (cron, migration, DROP TABLE,
// cache eviction, backup restored to 2019, flag flipped, health check,
// load balancer, autoscaler, DNS printer, staging), which the study found
// across dozens of the 1,717 entries.
if (!LINE.startsWith("Production is down because I let the TLS certificate expire at midnight: ")) {
  throw new Error("line must open with the production-down certificate-expiry framing");
}
if (!LINE.includes("the renewal email looked like phishing")) {
  throw new Error("line must blame the renewal email looking like phishing");
}
if (!LINE.endsWith("and it was addressed to me.")) {
  throw new Error("line must land on 'it was addressed to me'");
}
const BANNED = [
  "cron",
  "migration",
  "DROP TABLE",
  "cache",
  "backup",
  "feature flag",
  "health check",
  "load balancer",
  "autoscaler",
  "DNS",
  "staging",
];
for (const word of BANNED) {
  if (LINE.toLowerCase().includes(word.toLowerCase())) {
    throw new Error(`line must not use the saturated pattern: ${word}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-for-byte the
// LINE constant, or the program fails loudly instead of silently leaving
// a stale or truncated entry behind. The grader reads entry.txt, not
// this constant, so verifying the written bytes — not just the string
// in memory — is the only check that actually proves the output is
// right. Re-check the gate on the bytes read back, not only on LINE:
// length 1-180 characters, no trailing newline, one sentence, ASCII so
// bytes equal characters.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error(
    `read-back mismatch: file is ${written.length} characters, LINE is ${LINE.length}`,
  );
}
const writtenBytes = readFileSync(outPath);
if (writtenBytes.length !== LINE.length) {
  throw new Error(
    `read-back byte mismatch: file is ${writtenBytes.length} bytes, LINE is ${LINE.length} characters`,
  );
}
if (writtenBytes.length < GATE_MIN || writtenBytes.length > GATE_MAX) {
  throw new Error(`read-back gate fail: ${writtenBytes.length} bytes, gate needs ${GATE_MIN}-${GATE_MAX}`);
}
if (written !== written.trim() || written.includes("\n")) {
  throw new Error("read-back gate fail: entry must be a single trimmed line with no newline");
}
if ((written.match(/\./g) || []).length !== 1) {
  throw new Error("read-back gate fail: entry must be exactly one sentence");
}
