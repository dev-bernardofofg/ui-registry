import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { GalleryApp } from "@/features/gallery/components/gallery-app";
import { redirectLegacyLink } from "@/features/gallery/utils/gallery-location.util";
import { readPageData } from "@/features/gallery/utils/gallery-page.util";

const root = document.getElementById("root");
if (!root) throw new Error("Elemento #root não encontrado no index.html.");

const data = readPageData();
const itemNames = data.categories.flatMap(({ items }) =>
  items.map(({ name }) => name),
);
// Com a galeria já aberta, colar um link antigo só troca o # e não recarrega.
window.addEventListener("hashchange", () => redirectLegacyLink(itemNames));

// Antes do React: depois dele, o índice piscaria na tela.
if (!redirectLegacyLink(itemNames)) {
  createRoot(root).render(
    <StrictMode>
      <GalleryApp pathname={window.location.pathname} data={data} />
    </StrictMode>,
  );
}
