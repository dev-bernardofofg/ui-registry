import { createServer } from "node:net";

import { build, preview } from "vite";

import { LOCAL_HOST } from "./e2e.constant.ts";
import type { IGalleryServer } from "./e2e.interface.ts";

export const findFreePort = () =>
  new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.on("error", reject);
    server.listen(0, LOCAL_HOST, () => {
      const address = server.address();
      server.close(() => {
        if (address && typeof address === "object") resolve(address.port);
        else reject(new Error("Nenhuma porta livre."));
      });
    });
  });

export async function serveGallery(
  mode: "production" | "development",
  outDir: string,
): Promise<IGalleryServer> {
  // O Vite escolhe o React por NODE_ENV, e não por mode.
  process.env.NODE_ENV = mode;
  await build({
    mode,
    logLevel: "warn",
    build: {
      outDir,
      emptyOutDir: true,
      reportCompressedSize: false,
      // Sem isto, o aviso do React diria "ne" no lugar do nome do componente.
      minify: mode === "production",
      chunkSizeWarningLimit: Number.POSITIVE_INFINITY,
      rolldownOptions: { checks: { pluginTimings: false } },
    },
  });
  const port = await findFreePort();
  const server = await preview({
    logLevel: "warn",
    build: { outDir },
    preview: { port, strictPort: true, host: LOCAL_HOST },
  });
  return {
    origin: `http://${LOCAL_HOST}:${port}`,
    close: () => server.close(),
  };
}
