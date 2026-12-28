// Só o que um projeto shadcn já tem antes de instalar um item.
export const EMPTY_PROJECT_DEPENDENCIES = [
  "class-variance-authority",
  "cn",
  "lucide-react",
  "react",
  "react-dom",
  "tailwindcss",
  "tw-animate-css",
  "typescript",
  "@types/react",
  "@types/react-dom",
];
export const NEXT_PROJECT_DEPENDENCIES: Record<string, string> = {
  next: "^16.5.0",
  "@tailwindcss/postcss": "^4",
  "@types/node": "^24",
};
// O que o README exige do projeto, na versão mais antiga aceita.
export const MINIMUM_BASE_VERSIONS: Record<string, string> = {
  react: "19.0.0",
  "react-dom": "19.0.0",
  "@types/react": "19.0.0",
  "@types/react-dom": "19.0.0",
  typescript: "~5.9.0",
};
// Item que só existe com o TanStack Router não roda em Next.
export const ROUTER_PACKAGE = "@tanstack/react-router";

// A mais antiga aceita e a do projeto novo: tipo de lib recente quebra só na antiga.
export const TYPECHECK_LIBS = ["ES2020", "ES2023"];
export const MAX_INSTALLS = 8;
export const INSTALL_LOGS_DIRECTORY = "node_modules/.cache/ui-registry/install";

export const RAW_FILES_URL = "https://raw.githubusercontent.com/";
export const REPOSITORY_VARIABLE = "UI_REGISTRY_REPOSITORY";
export const SOURCE_VARIABLE = "UI_REGISTRY_SOURCE";
export const NEXT_START_TIMEOUT_MS = 30_000;
export const NEXT_POLL_MS = 200;
export const NPM_CALLS_FILE = "npm-calls.jsonl";
// A tag simulada precisa de um commit, e a máquina pode não ter identidade no git.
export const GIT_IDENTITY =
  "-c user.name=ui-registry -c user.email=ui-registry@localhost -c commit.gpgsign=false -c tag.gpgsign=false -c core.autocrlf=false";
export const CLI_OUTPUT_MARKER = "\n--- saída da CLI ---\n";
