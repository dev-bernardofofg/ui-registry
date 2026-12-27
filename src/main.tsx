import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { GalleryPage } from "@/features/gallery/components/gallery-page";

const root = document.getElementById("root");
if (!root) throw new Error("Elemento #root não encontrado no index.html.");

createRoot(root).render(
  <StrictMode>
    <GalleryPage />
  </StrictMode>,
);
