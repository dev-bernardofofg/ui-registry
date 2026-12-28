import { appendFileSync } from "node:fs";

import { NPM_CALLS_FILE } from "./install-check.constant.ts";

// Entra no lugar do npm na prova isolada: só anota o que a CLI instalaria.
appendFileSync(NPM_CALLS_FILE, `${JSON.stringify(process.argv.slice(2))}\n`);
