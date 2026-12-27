import { useEffect, useState } from "react";

import { REPOSITORY_URL } from "../gallery.constant";
import { toThemeCss } from "../gallery-theme.mapper";
import { useGalleryTheme } from "../hooks/use-gallery-theme";
import { readGalleryCategories } from "../utils/gallery-catalog.util";
import { GalleryItem } from "./gallery-item";
import { GalleryNav } from "./gallery-nav";
import { ThemeControls } from "./theme-controls";

export function GalleryPage() {
  const [categories] = useState(readGalleryCategories);
  const { preset, setPreset, isDark, setIsDark } = useGalleryTheme();

  // O navegador procura a âncora antes de o React montar os itens.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <style>{toThemeCss(preset)}</style>
      <a
        href="#conteudo"
        className="sr-only rounded-md bg-background px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        Pular para os itens
      </a>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 lg:py-10">
        <header className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              ui-registry
            </h1>
            <p className="max-w-prose text-sm leading-relaxed">
              Escolha um item, copie a instrução e cole no agente do seu
              projeto. O código está no{" "}
              <a
                href={REPOSITORY_URL}
                className="rounded-sm underline underline-offset-4"
              >
                GitHub
              </a>
              .
            </p>
          </div>
          <ThemeControls
            preset={preset}
            isDark={isDark}
            onPresetChange={setPreset}
            onDarkChange={setIsDark}
          />
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            Os itens herdam as cores do projeto. Para usar as daqui, copie as
            variáveis e troque os valores onde o projeto já define :root e
            .dark. O preview usa o style new-york: se o projeto alterou os
            componentes base, a aparência muda.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
          <GalleryNav categories={categories} />
          <main
            id="conteudo"
            tabIndex={-1}
            className="flex min-w-0 flex-col gap-12 outline-none"
          >
            {categories.map((category) => (
              <section
                key={category.id}
                aria-labelledby={`categoria-${category.id}`}
                className="flex flex-col gap-6"
              >
                <h2
                  id={`categoria-${category.id}`}
                  className="text-xl font-semibold tracking-tight"
                >
                  {category.label}
                </h2>
                {category.items.map((item) => (
                  <GalleryItem key={item.name} item={item} />
                ))}
              </section>
            ))}
          </main>
        </div>
      </div>
    </>
  );
}
