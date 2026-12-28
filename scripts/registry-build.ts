import { buildRegistry, writeStaleFiles } from "./registry-build.util.ts";

const { registry, version, files, errors } = await buildRegistry();

if (errors.length > 0) {
  console.error(`Nada foi gravado:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
const written = await writeStaleFiles(files);
for (const filePath of written) console.log(`gravou  ${filePath}`);
console.log(
  `registry gerado: ${registry.items.length} itens na versão ${version}.`,
);
