import { PAGE_DATA_ID } from "@/constants/registry.constant";

import type { IGalleryPageData } from "../types/gallery.interface";

export function readPageData(): IGalleryPageData {
  const element = document.getElementById(PAGE_DATA_ID);
  if (!element?.textContent) {
    return { agentRequest: "", categories: [], items: [] };
  }
  return JSON.parse(element.textContent);
}
