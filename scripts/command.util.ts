import { spawn } from "node:child_process";

import { COMMAND_OUTPUT_TAIL, NO_ANSWERS } from "./registry.constant.ts";
import type { ICommandOptions } from "./registry.interface.ts";

export function runCommand(
  command: string,
  { cwd, answerNo }: ICommandOptions = {},
) {
  return new Promise<string>((resolve, reject) => {
    // No Windows, npx e npm são .cmd: só rodam com shell.
    const child = spawn(command, { cwd, shell: true });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    // A CLI pode sair sem ler todas as respostas.
    child.stdin.on("error", () => undefined);
    if (answerNo) child.stdin.write(NO_ANSWERS);
    else child.stdin.end();

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(output);
        return;
      }
      reject(
        new Error(
          `"${command}" saiu com código ${code}.\n${output.slice(-COMMAND_OUTPUT_TAIL)}`,
        ),
      );
    });
  });
}
