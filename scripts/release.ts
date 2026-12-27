import { SHADCN_CLI } from "../src/constants/registry.constant.ts";
import {
  findRegistryErrors,
  readRegistrySources,
} from "./check-registry.util.ts";
import { runCommand } from "./command.util.ts";
import { findGitErrors } from "./git-check.util.ts";
import { checkInstalls } from "./install-check.util.ts";
import { TAG_PATTERN } from "./registry.constant.ts";
import type { IReleaseStep, IReleaseStepResult } from "./registry.interface.ts";

const [tag = ""] = process.argv.slice(2);
if (!TAG_PATTERN.test(tag)) {
  console.error("Informe a tag que será criada: npm run release -- v0.2.0");
  process.exit(1);
}

const sources = await readRegistrySources();
const errors = await findRegistryErrors(sources);
if (tag !== `v${sources.packageJson.version}`) {
  errors.unshift(
    `a tag pedida é ${tag}, mas o package.json está na versão ${sources.packageJson.version}.`,
  );
}
errors.unshift(...(await findGitErrors(tag)));

if (errors.length > 0) {
  console.error(`Release ${tag} barrada:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("ok      git, versão, demos e README");

const steps: IReleaseStep[] = [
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
  {
    name: "build da galeria",
    run: async () => {
      await runCommand("npx vite build");
    },
  },
  {
    name: "instalação em projeto new-york vazio",
    run: () => checkInstalls(sources),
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
    return { name, error: String(error) };
  }
};

const results = await Promise.all(steps.map(runStep));
const failures = results.filter((result) => result.error);
if (failures.length > 0) {
  const details = failures.map(({ name, error }) => `## ${name}\n${error}`);
  console.error(`\nRelease ${tag} barrada:\n\n${details.join("\n\n")}`);
  process.exit(1);
}
console.log(`\nTudo certo para criar a tag ${tag}.`);
