import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { runCommand } from "./command.util.ts";
import { MINIMUM_BASE_VERSIONS } from "./install-check.constant.ts";
import { saveFailure, toFullChain } from "./install-check.util.ts";
import {
  checkTypes,
  createEmptyProject,
  toInstalledPath,
} from "./install-project.util.ts";
import { ITEM_PACKAGE_RANGES, PACKAGE_FILE } from "./registry.constant.ts";
import type { InstallRunner, IPackageJson } from "./registry.interface.ts";

// "^5.100.0" aceita a partir da 5.100.0, e "^4", a partir da 4.0.0.
function toMinimumVersion(range: string) {
  const [major = "0", minor = "0", patch = "0"] = range
    .replace("^", "")
    .split(".");
  return `${major}.${minor}.${patch}`;
}

async function writeMinimumPackages(directory: string) {
  const { dependencies }: IPackageJson = JSON.parse(
    await readFile(PACKAGE_FILE, "utf8"),
  );
  const minimums = { ...MINIMUM_BASE_VERSIONS };
  for (const [name, range] of Object.entries(ITEM_PACKAGE_RANGES)) {
    // Sem faixa, o projeto instala a mais nova.
    if (range) minimums[name] = toMinimumVersion(range);
  }
  const packagePath = path.join(directory, PACKAGE_FILE);
  const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
  packageJson.dependencies = {
    ...dependencies,
    ...packageJson.dependencies,
    ...minimums,
  };
  await writeFile(packagePath, JSON.stringify(packageJson));
  return minimums;
}

// Tipo que só existe em versão nova passa nas outras provas, que instalam a mais recente.
export const checkMinimum: InstallRunner = async ({ items, allItems }) => {
  const directory = await mkdtemp(path.join(tmpdir(), "ui-registry-"));
  try {
    await createEmptyProject(directory);
    const minimums = await writeMinimumPackages(directory);
    await cp("src/components/ui", path.join(directory, "src/components/ui"), {
      recursive: true,
    });
    for (const { files } of toFullChain(items, allItems)) {
      for (const { path: source, target } of files) {
        const filePath = path.join(directory, toInstalledPath(target));
        await mkdir(path.dirname(filePath), { recursive: true });
        await cp(source, filePath);
      }
    }
    await runCommand("npm install --no-audit --no-fund", { cwd: directory });
    await checkTypes(directory, directory);
    const versions = Object.entries(minimums).map((entry) => entry.join(" "));
    console.log(`ok      ${items.length} itens com ${versions.join(", ")}`);
    return [];
  } catch (error) {
    return [await saveFailure("minimum", error)];
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5 });
  }
};
