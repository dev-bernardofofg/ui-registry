import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { Readable } from "node:stream";

import {
  COMMAND_LIMIT_MS,
  MS_PER_SECOND,
  NO_ANSWER,
  OUTPUT_EDGE_LENGTH,
} from "./registry.constant.ts";
import type { ICommandOptions } from "./registry.interface.ts";

function* repeatNo() {
  while (true) yield NO_ANSWER;
}

// Com shell, encerrar o filho no Windows deixaria o comando de verdade rodando.
function stopTree(child: ChildProcess) {
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
    return;
  }
  child.kill();
}

export function runCommand(
  command: string,
  { cwd, answerNo, env, limitMs = COMMAND_LIMIT_MS }: ICommandOptions = {},
) {
  return new Promise<string>((resolve, reject) => {
    // No Windows, npx e npm são .cmd: só rodam com shell.
    const child = spawn(command, {
      cwd,
      shell: true,
      env: { ...process.env, ...env },
    });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    // A CLI pode sair sem ler todas as respostas.
    child.stdin.on("error", () => undefined);
    if (answerNo) {
      // Sem fim, como o "yes n |": cada pergunta consome tudo o que já chegou, e uma leitura à espera de dado
      // prenderia a CLI, na pergunta seguinte ou ao sair.
      Readable.from(repeatNo()).pipe(child.stdin);
    } else {
      child.stdin.end();
    }
    const limitTimer = setTimeout(() => {
      stopTree(child);
      const seconds = Math.round(limitMs / MS_PER_SECOND);
      reject(
        new Error(
          `"${command}" passou de ${seconds} s e foi encerrado.\n${toShortOutput(output)}`,
        ),
      );
    }, limitMs);
    child.on("close", () => clearTimeout(limitTimer));

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(output);
        return;
      }
      reject(new Error(`"${command}" saiu com código ${code}.\n${output}`));
    });
  });
}

// Compilador põe o erro no começo da saída, e a CLI, no fim.
export function toShortOutput(text: string) {
  if (text.length <= 2 * OUTPUT_EDGE_LENGTH) return text;
  return `${text.slice(0, OUTPUT_EDGE_LENGTH)}\n[...]\n${text.slice(-OUTPUT_EDGE_LENGTH)}`;
}
