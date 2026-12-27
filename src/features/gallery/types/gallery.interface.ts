import type { ComponentType, ReactNode } from "react";

import type { IRegistryItem } from "@/types/registry.interface";

export type ThemeVariables = Record<string, string>;
export type CopyStatus = "idle" | "copied" | "failed";

export interface IThemePreset {
  id: string;
  label: string;
  light: ThemeVariables;
  dark: ThemeVariables;
}

export interface ISourceFile {
  name: string;
  content: string;
}

export interface IGalleryItem {
  name: string;
  description: string;
  version: string;
  command: string;
  instruction: string;
  files: ISourceFile[];
  Demo: ComponentType;
}

export interface IGalleryCategory {
  id: string;
  label: string;
  items: IGalleryItem[];
}

export interface IDemoModule {
  Demo: ComponentType;
}

export interface IGalleryItemInput {
  item: IRegistryItem;
  registryItems: IRegistryItem[];
  pageUrl: string;
  sources: Record<string, string>;
  demos: Record<string, IDemoModule>;
}

export interface IGalleryItemProps {
  item: IGalleryItem;
}

export interface IGalleryNavProps {
  categories: IGalleryCategory[];
}

export interface IThemeControlsProps {
  preset: IThemePreset;
  isDark: boolean;
  onPresetChange: (preset: IThemePreset) => void;
  onDarkChange: (isDark: boolean) => void;
}

export interface ICopyButtonProps {
  text: string;
  label: string;
  // Completa o nome para leitor de tela: "Copiar comando de form-text-field".
  context?: string;
  variant?: "default" | "outline";
}

export interface ITextBlockProps {
  text: string;
  label: string;
  isWrapped?: boolean;
}

export interface IInlineCodeTextProps {
  text: string;
}

export interface IDemoStateProps {
  title: string;
  children: ReactNode;
}
