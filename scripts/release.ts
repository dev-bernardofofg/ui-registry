import { readFile } from "node:fs/promises";

import { SHADCN_CLI } from "../src/constants/registry.constant.ts";
import {
  findRegistryErrors,
  findUpgradeErrors,
  readRegistry,
} from "./check-registry.util.ts";
import { runCommand, toShortOutput } from "./command.util.ts";
import { findGitErrors } from "./git-check.util.ts";
import { checkIsolated, checkNext, checkReal } from "./install-check.util.ts";
import { checkMinimum } from "./install-minimum.util.ts";
import { checkRecipes } from "./recipe-check.util.ts";
import {
  E2E_LIMIT_MS,
  PACKAGE_FILE,
  README_FILE,
  TAG_PATTERN,
} from "./registry.constant.ts";
import type {
  IInstallInput,
  InstallRunner,
  IPackageJson,
  IReleaseStep,
  IReleaseStepResult,
} from "./registry.interface.ts";

const [tag = ""] = process.argv.slice(2);
if (!TAG_PATTERN.test(tag)) {
  console.error("Informe a tag que será criada: npm run release -- v0.4.0");
  process.exit(1);
}

const { version }: IPackageJson = JSON.parse(
  await readFile(PACKAGE_FILE, "utf8"),
);
const errors = await findRegistryErrors([]);
errors.push(...findUpgradeErrors(await readFile(README_FILE, "utf8"), tag));
if (tag !== `v${version}`) {
  errors.unshift(
    `a tag pedida é ${tag}, mas o package.json está na versão ${version}.`,
  );
}
errors.unshift(...(await findGitErrors(tag)));

if (errors.length > 0) {
  console.error(`Release ${tag} barrada:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("ok      git, versão, demos e README");

const { items } = await readRegistry();
const installInput: IInstallInput = {
  items,
  allItems: items,
  version,
  isPartial: false,
};
const runInstall = async (runner: InstallRunner) => {
  const installErrors = await runner(installInput);
  if (installErrors.length > 0) throw new Error(installErrors.join("\n\n"));
};

const quickSteps: IReleaseStep[] = [
  {
    name: "registry validate",
    run: async () => {
      await runCommand(`npx --yes ${SHADCN_CLI} registry validate`);
    },
  },
  {
    name: "tsc",
    run: async () => {
      await runCommand("npm run typecheck");
    },
  },
  {
    name: "testes",
    run: async () => {
      await runCommand("npm test");
    },
  },
];
// Uma de cada vez e por último: cada uma ocupa a máquina inteira.
const heavySteps: IReleaseStep[] = [
  {
    // Refaz o build da galeria.
    name: "roteiro de navegador",
    run: async () => {
      await runCommand("npm run e2e", { limitMs: E2E_LIMIT_MS });
    },
  },
  { name: "instalação isolada", run: () => runInstall(checkIsolated) },
  { name: "instalação real", run: () => runInstall(checkReal) },
  { name: "versões mínimas", run: () => runInstall(checkMinimum) },
  { name: "next build", run: () => runInstall(checkNext) },
  {
    name: "receitas de tela",
    run: async () => {
      const recipeErrors = await checkRecipes(items, []);
      if (recipeErrors.length > 0) throw new Error(recipeErrors.join("\n\n"));
    },
  },
];

const runStep = async ({
  name,
  run,
}: IReleaseStep): Promise<IReleaseStepResult> => {
  try {
    await run();
    console.log(`ok      ${name}`);
    return { name, error: "" };
  } catch (error) {
    console.log(`falhou  ${name}`);
    return { name, error: toShortOutput(String(error)) };
  }
};

const stopOnFailure = (results: IReleaseStepResult[]) => {
  const failures = results.filter((result) => result.error);
  if (failures.length === 0) return;
  const details = failures.map(({ name, error }) => `## ${name}\n${error}`);
  console.error(`\nRelease ${tag} barrada:\n\n${details.join("\n\n")}`);
  process.exit(1);
};

// Com tipo ou teste quebrado, as provas pesadas só gastariam minutos.
stopOnFailure(await Promise.all(quickSteps.map(runStep)));
const heavyResults: IReleaseStepResult[] = [];
for (const step of heavySteps) heavyResults.push(await runStep(step));
stopOnFailure(heavyResults);
console.log(`\nTudo certo para criar a tag ${tag}.`);
