import type { ComponentType, ReactNode, RefObject } from "react";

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

export interface IThemeStorageKeys {
  preset: string;
  mode: string;
}

export interface IGalleryTheme {
  preset: IThemePreset;
  isDark: boolean;
}

export interface IGalleryCard {
  name: string;
  description: string;
}

export interface IGalleryCategory {
  id: string;
  label: string;
  items: IGalleryCard[];
}

export interface IGalleryFilters {
  search: string;
  categoryId: string;
}

export interface IPackageChanges {
  dependencies: string[];
  // Componentes do shadcn que a CLI instala junto e que trazem dependências próprias.
  officialItems: string[];
  setup: string;
}

export interface IGalleryItem {
  name: string;
  description: string;
  version: string;
  categoryLabel: string;
  command: string;
  dryRunCommand: string;
  instruction: string;
  packageChanges: IPackageChanges;
  // null: o código não carregou.
  sourceFiles: Promise<ISourceFile[] | null>;
  Demo: ComponentType;
}

export interface IDemoModule {
  Demo: ComponentType;
}

export interface IGalleryItemInput {
  item: IRegistryItem;
  registryItems: IRegistryItem[];
  sourceFiles: Promise<ISourceFile[] | null>;
  Demo: ComponentType;
}

export interface IGalleryAppProps {
  pathname: string;
}

export interface IGalleryLayoutProps {
  children: ReactNode;
}

export interface IGalleryItemProps {
  name: string;
}

export interface IGalleryCardProps {
  card: IGalleryCard;
  search: string;
}

export interface IGalleryFiltersProps {
  filters: IGalleryFilters;
  categories: IGalleryCategory[];
  searchRef: RefObject<HTMLInputElement | null>;
  onChange: (filters: IGalleryFilters) => void;
}

export interface IPackageChangesProps {
  item: IGalleryItem;
}

export interface ISourceFilesProps {
  sourceFiles: IGalleryItem["sourceFiles"];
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
