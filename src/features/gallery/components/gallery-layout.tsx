import { useEffect } from "react";

import { INDEX_PATH } from "@/constants/registry.constant";

import { REPOSITORY_URL } from "../gallery.constant";
import { useGalleryTheme } from "../hooks/use-gallery-theme";
import type { IGalleryLayoutProps } from "../types/gallery.interface";
import { ThemeControls } from "./theme-controls";

export function GalleryLayout({ children }: IGalleryLayoutProps) {
  const { preset, isDark, changePreset, changeDark } = useGalleryTheme();

  // O navegador procura a âncora antes de o React montar a página.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only rounded-md bg-background px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-6 sm:px-6 lg:py-10">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b pb-4">
          <a
            href={INDEX_PATH}
            className="rounded-sm font-mono font-semibold underline-offset-4 hover:underline"
          >
            ui-registry
          </a>
          <ThemeControls
            preset={preset}
            isDark={isDark}
            onPresetChange={changePreset}
            onDarkChange={changeDark}
          />
        </header>
        <main id="conteudo" tabIndex={-1} className="min-w-0 outline-none">
          {children}
        </main>
        <footer className="border-t pt-4 text-sm leading-relaxed text-muted-foreground">
          <p className="max-w-prose">
            Os itens herdam as cores do projeto. Para usar as daqui, copie as
            variáveis e troque os valores onde o projeto já define :root e
            .dark. O preview usa o style new-york: se o projeto alterou os
            componentes base, a aparência muda. O código está no{" "}
            <a
              href={REPOSITORY_URL}
              className="rounded-sm underline underline-offset-4"
            >
              GitHub
            </a>
            .
          </p>
        </footer>
      </div>
    </>
  );
}
