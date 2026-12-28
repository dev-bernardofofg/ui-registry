export const E2E_FAILURES_DIRECTORY = "node_modules/.cache/ui-registry/e2e";
// Build com o React de desenvolvimento: só ele avisa de key repetida, HTML inválido e título faltando.
export const DEV_BUILD_DIRECTORY = "node_modules/.cache/ui-registry/dev-build";
export const PRODUCTION_BUILD_DIRECTORY = "dist";
export const LOCAL_HOST = "127.0.0.1";

export const PHONE_WIDTH = 375;
export const DESKTOP_WIDTH = 1280;
export const VIEWPORT_HEIGHT = 900;
export const MAX_TABS = 3;

export const ACTION_TIMEOUT_MS = 5000;
export const EXPECT_TIMEOUT_MS = 3000;
export const EXPECT_INTERVAL_MS = 50;
// Efeito que roda depois da primeira pintura ainda pode dar erro ou aumentar a página.
export const SETTLE_MS = 200;
export const RESIZE_SETTLE_MS = 50;
