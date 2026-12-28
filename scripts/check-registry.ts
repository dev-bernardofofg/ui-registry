import { findRegistryErrors, readRegistry } from "./check-registry.util.ts";

const names = process.argv.slice(2);
const errors = await findRegistryErrors(names);

if (errors.length > 0) {
  console.error(`registry inválido:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
const { items } = await readRegistry();
console.log(`registry ok: ${names.length || items.length} itens.`);
