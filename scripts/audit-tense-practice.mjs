// Naturalness audit for the tense drill.
//   npm run tense:audit                      check 20,000 default questions; exit 1 on any violation
//   npm run tense:audit -- --count 50000     larger run
//   npm run tense:audit -- --seed 7          another deterministic sample
//   npm run tense:audit -- --samples out.txt also write samples for every tense × mode × form
import { build } from "esbuild";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const option = name => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  if (!args[i + 1] || args[i + 1].startsWith("--")) throw new Error(`${name} needs a value`);
  return args[i + 1];
};
for (const arg of args) {
  if (arg.startsWith("--") && !["--count", "--seed", "--samples"].includes(arg)) throw new Error(`Unknown option: ${arg}`);
}
const count = Number(option("--count") ?? 20000);
const seed = Number(option("--seed") ?? 20261219);
const samplesFile = option("--samples");
if (!Number.isInteger(count) || count < 1) throw new Error("--count must be a positive integer");
if (!Number.isInteger(seed)) throw new Error("--seed must be an integer");

const temporary = await mkdtemp(join(root, ".tense-audit-"));
try {
  const entry = join(temporary, "audit.mjs");
  await build({ entryPoints: [join(root, "scripts/tense-practice-audit.ts")], outfile: entry, bundle: true, platform: "node", format: "esm", logLevel: "silent" });
  const { runAudit, sampleCombinations } = await import(pathToFileURL(entry).href);

  const result = runAudit(count, seed);
  const pct = n => `${((100 * (n ?? 0)) / count).toFixed(1)}%`;
  const s = result.stats;
  console.log(`Tense practice audit: ${count} questions, seed ${seed}`);
  console.log(`  modes: verbal ${pct(s["mode:verbal"])}, nominal ${pct(s["mode:nominal"])}, passive ${pct(s["mode:passive"])}`);
  console.log(`  verbal device subjects: ${s["verbal:thing-subject"] ?? 0}, Who subject questions: ${s["verbal:who-subject-question"] ?? 0}, agentless passives: ${s["passive:agent-omitted"] ?? 0}`);
  for (const mode of ["verbal", "nominal", "passive"]) {
    const entries = Object.entries(s).filter(([key]) => key.startsWith(`wh:${mode}:`));
    const total = entries.reduce((sum, [, n]) => sum + n, 0);
    console.log(`  WH ${mode}: ${entries.sort((a, b) => b[1] - a[1]).map(([key, n]) => `${key.split(":")[2]} ${Math.round((100 * n) / total)}%`).join(", ")}`);
  }

  if (samplesFile) {
    const target = resolve(process.cwd(), samplesFile);
    await writeFile(target, sampleCombinations() + "\n", "utf8");
    console.log(`  samples written to ${target}`);
  }

  if (result.violations.length) {
    console.error(`\n${result.violations.length} rule(s) violated:`);
    for (const { rule, hits, examples } of result.violations) {
      console.error(`  ✖ ${rule.id} (${hits}): ${rule.description}`);
      for (const example of examples) console.error(`      ${example}`);
    }
    process.exitCode = 1;
  } else {
    console.log("\n✔ No unnatural patterns found.");
  }
} finally {
  await rm(temporary, { recursive: true, force: true });
}
