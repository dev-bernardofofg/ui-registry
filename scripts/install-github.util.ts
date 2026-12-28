import { cp, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import {
  REGISTRY_SOURCE,
  SHADCN_CLI,
} from "../src/constants/registry.constant.ts";
import { runCommand } from "./command.util.ts";
import {
  GIT_IDENTITY,
  REPOSITORY_VARIABLE,
  SOURCE_VARIABLE,
} from "./install-check.constant.ts";
import { REGISTRY_DIRECTORY, REGISTRY_FILE } from "./registry.constant.ts";
import type { Environment } from "./registry.interface.ts";

// A tag ainda não existe no GitHub. Aqui ela existe num repo temporário, e a CLI chega nele
// pelo mesmo endereço que o projeto de verdade vai usar.
export async function createFakeGithub(
  root: string,
  tag: string,
): Promise<Environment> {
  const directory = path.join(root, "github");
  await mkdir(directory);
  await cp(REGISTRY_FILE, path.join(directory, REGISTRY_FILE));
  await cp(REGISTRY_DIRECTORY, path.join(directory, REGISTRY_DIRECTORY), {
    recursive: true,
  });
  for (const command of [
    "init --quiet",
    "add --all",
    "commit --quiet --no-verify --message registry",
    `tag ${tag}`,
  ]) {
    await runCommand(`git ${GIT_IDENTITY} ${command}`, { cwd: directory });
  }
  return {
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: `url.${pathToFileURL(directory).href}.insteadOf`,
    GIT_CONFIG_VALUE_0: `https://github.com/${REGISTRY_SOURCE}.git`,
    NODE_OPTIONS: `--import ${pathToFileURL(path.resolve("scripts/fake-github.ts")).href}`,
    [REPOSITORY_VARIABLE]: directory,
    [SOURCE_VARIABLE]: REGISTRY_SOURCE,
  };
}

// O npm falso fica antes do verdadeiro no PATH.
export async function createFakeNpm(root: string): Promise<Environment> {
  const directory = path.join(root, "bin");
  const script = path.resolve("scripts/fake-npm.ts");
  await mkdir(directory);
  await writeFile(
    path.join(directory, "npm.cmd"),
    `@"${process.execPath}" "${script}" %*\r\n`,
  );
  await writeFile(
    path.join(directory, "npm"),
    `#!/bin/sh\nexec "${process.execPath}" "${script}" "$@"\n`,
    { mode: 0o755 },
  );
  return { PATH: `${directory}${path.delimiter}${process.env.PATH}` };
}

// O npx confere o pacote a cada chamada. Uma vez basta: depois, a CLI roda direto da pasta dele.
export async function findShadcnCli() {
  const output = await runCommand(
    `npm exec --yes --package=${SHADCN_CLI} -- node -p process.env.PATH`,
  );
  const [binDirectory = ""] = output
    .split(/\r?\n/)
    .filter((line) => line.includes("_npx"))
    .flatMap((line) => line.split(path.delimiter))
    .filter((entry) => entry.includes("_npx"));
  if (!binDirectory) {
    throw new Error(`O npm não disse onde está o ${SHADCN_CLI}.\n${output}`);
  }
  return path.join(binDirectory.trim(), "../shadcn/dist/index.js");
}
