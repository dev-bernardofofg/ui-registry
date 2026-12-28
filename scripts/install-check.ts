import { readRegistry, selectItems } from "./check-registry.util.ts";
import { checkIsolated, checkNext, checkReal } from "./install-check.util.ts";
import { checkMinimum } from "./install-minimum.util.ts";
import type { InstallRunner } from "./registry.interface.ts";

const RUNNERS: Record<string, InstallRunner> = {
  isolated: checkIsolated,
  real: checkReal,
  next: checkNext,
  minimum: checkMinimum,
};

const [mode = "", ...names] = process.argv.slice(2);
const runner = RUNNERS[mode];
if (!runner) {
  console.error(`Diga a prova: ${Object.keys(RUNNERS).join(", ")}.`);
  process.exit(1);
}

const startedAt = performance.now();
const registry = await readRegistry();
const items = selectItems(registry, names);
const [{ meta } = { meta: { version: "" } }] = registry.items;
const errors = await runner({
  items,
  allItems: registry.items,
  version: meta.version,
  isPartial: names.length > 0,
});
if (errors.length > 0) {
  console.error(`\nfalhou:\n\n${errors.join("\n\n")}`);
  process.exitCode = 1;
}
const seconds = Math.round((performance.now() - startedAt) / 1000);
console.log(`${mode}: ${seconds} s.`);
