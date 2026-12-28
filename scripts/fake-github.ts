import { execFileSync } from "node:child_process";

import {
  RAW_FILES_URL,
  REPOSITORY_VARIABLE,
  SOURCE_VARIABLE,
} from "./install-check.constant.ts";

// Carregado antes da CLI, com --import: ela baixa os arquivos daqui do repo temporário, e o resto da rede.
const repository = process.env[REPOSITORY_VARIABLE] || "";
const prefix = `${RAW_FILES_URL}${process.env[SOURCE_VARIABLE]}/`;
const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  let url = String(input);
  if (input instanceof Request) url = input.url;
  if (!url.startsWith(prefix)) return realFetch(input, init);

  const [commit = "", ...path] = url.slice(prefix.length).split("/");
  try {
    const content = execFileSync(
      "git",
      ["-C", repository, "show", `${commit}:${path.join("/")}`],
      { stdio: ["ignore", "pipe", "ignore"] },
    );
    return new Response(new Uint8Array(content));
  } catch {
    return new Response(null, { status: 404 });
  }
};
