import {
  findRegistryErrors,
  readRegistrySources,
} from "./check-registry.util.ts";

const sources = await readRegistrySources();
const errors = await findRegistryErrors(sources);

if (errors.length > 0) {
  console.error(`registry inválido:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `registry ok: ${sources.registry.items.length} itens na versão ${sources.packageJson.version}.`,
);
