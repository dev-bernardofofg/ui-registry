import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { runCommand } from "./command.util.ts";
import {
  MINIMUM_BASE_VERSIONS,
  TYPE_TESTS_DIRECTORY,
} from "./install-check.constant.ts";
import { saveFailure, toFullChain } from "./install-check.util.ts";
import {
  checkTypes,
  createEmptyProject,
  toInstalledPath,
} from "./install-project.util.ts";
import { ITEM_PACKAGE_RANGES, PACKAGE_FILE } from "./registry.constant.ts";
import type { InstallRunner, IPackageJson } from "./registry.interface.ts";
import { findImportedItems } from "./registry-chain.util.ts";
import { TYPE_TEST_PATTERN } from "./source-check.constant.ts";
import { readSourceFiles } from "./source-check.util.ts";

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

async function readTypeTests(items: IRegistryItem[]) {
  const sources = await Promise.all(
    items.map(({ name }) => readSourceFiles(name)),
  );
  return sources
    .flat()
    .filter(({ fileName }) => TYPE_TEST_PATTERN.test(fileName));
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
    const typeTests = await readTypeTests(items);
    await mkdir(path.join(directory, TYPE_TESTS_DIRECTORY));
    for (const { path: source, fileName } of typeTests) {
      await cp(source, path.join(directory, TYPE_TESTS_DIRECTORY, fileName));
    }
    // O teste pode misturar o item com outros, que ele não traz.
    const testedItems = findImportedItems(
      typeTests.flatMap(({ imports }) => imports),
      allItems,
    );
    for (const { files } of toFullChain([...items, ...testedItems], allItems)) {
      for (const { path: source, target } of files) {
        const filePath = path.join(directory, toInstalledPath(target));
        await mkdir(path.dirname(filePath), { recursive: true });
        await cp(source, filePath);
      }
    }
    await runCommand("npm install --no-audit --no-fund", { cwd: directory });
    await checkTypes(directory, directory);
    const versions = Object.entries(minimums).map((entry) => entry.join(" "));
    const testCount = typeTests.filter(({ fileName }) =>
      fileName.endsWith(".type-test.ts"),
    ).length;
    console.log(
      `ok      ${items.length} itens e ${testCount} teste de tipos com ${versions.join(", ")}`,
    );
    return [];
  } catch (error) {
    return [await saveFailure("minimum", error)];
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5 });
  }
};
