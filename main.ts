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

// The comic hinge must be the certificate-expiry excuse itself: the line
// has to open with the production-down framing, name the TLS certificate,
// blame the renewal email looking like phishing, and land the punch on
// "it was addressed to me" as the final words. It must not fall back on
// any of the field's saturated patterns (cron, migration, DROP TABLE,
// cache eviction, backup restored to 2019, flag flipped, health check,
// load balancer, autoscaler, DNS printer, staging), which the study found
// across dozens of the 1,717 entries.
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

// verifyLine validates the full structure of the entry line before it is
// written (and again on the bytes read back): gate length, single trimmed
// sentence, ASCII, the production-down + TLS-certificate opening, the
// phishing renewal-email hinge, the "it was addressed to me" landing, no
// saturated field pattern, and a tight word count (24 words — every word
// earns its place, criterion 4 of the judge). `source` names what is being
// checked so a failure says whether the constant or the file is at fault.
function verifyLine(line: string, source: string): void {
  const fail = (reason: string): never => {
    throw new Error(`${source}: ${reason}`);
  };
  // The gate only accepts 1-180 characters of non-blank UTF-8 text, so
  // refuse to write anything that would fail it instead of submitting an
  // invalid entry. The line is plain ASCII, so its byte length equals its
  // character length — short text also wins the size tie-break. No trailing
  // newline: the file must be exactly the line, one sentence ending with a
  // single full stop.
  if (line.length < GATE_MIN || line.length > GATE_MAX || !/\S/.test(line)) {
    fail(`line is ${line.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
  }
  if (line.includes("\n")) {
    fail("line must not contain a newline");
  }
  if (line !== line.trim()) {
    fail("line must not start or end with whitespace");
  }
  if (Buffer.byteLength(line, "utf8") !== line.length) {
    fail("line must be plain ASCII so bytes equal characters");
  }
  if (!/[.!?]$/.test(line)) {
    fail("line must end with sentence punctuation");
  }
  if ((line.match(/\./g) || []).length !== 1) {
    fail("line must be exactly one sentence");
  }
  if (line.includes("  ")) {
    fail("line must not contain double spaces");
  }
  if (!line.startsWith("Production is down because I let the TLS certificate expire at midnight: ")) {
    fail("line must open with the production-down certificate-expiry framing");
  }
  if (!line.includes("the renewal email looked like phishing")) {
    fail("line must blame the renewal email looking like phishing");
  }
  if (!line.endsWith("and it was addressed to me.")) {
    fail("line must land on 'it was addressed to me'");
  }
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 20 || words.length > 28) {
    fail(`line has ${words.length} words; a tight one-line excuse needs 20-28`);
  }
  for (const word of BANNED) {
    if (line.toLowerCase().includes(word.toLowerCase())) {
      fail(`line must not use the saturated pattern: ${word}`);
    }
  }
}

verifyLine(LINE, "LINE");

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
// Re-run the full structural verification on the bytes read back, not
// only on LINE: the grader reads entry.txt, so a file that drifted from
// the constant (stale write, truncation, encoding change) must fail here
// even if the constant itself is valid.
verifyLine(written, "read-back");
