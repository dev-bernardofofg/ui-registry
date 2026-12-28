import { readRegistry } from "./check-registry.util.ts";
import { checkRecipes } from "./recipe-check.util.ts";

const startedAt = performance.now();
const { items } = await readRegistry();
const errors = await checkRecipes(items, process.argv.slice(2));
if (errors.length > 0) {
  console.error(`\nfalhou:\n\n${errors.join("\n\n")}`);
  process.exitCode = 1;
}
const seconds = Math.round((performance.now() - startedAt) / 1000);
console.log(`receitas: ${seconds} s.`);
