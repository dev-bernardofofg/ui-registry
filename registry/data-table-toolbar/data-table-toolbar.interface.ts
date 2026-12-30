export interface IToolbarOption {
  value: string;
  label: string;
}

// ui-registry: data-table-toolbar v0.6.1
export interface IToolbarFilter {
  label: string;
  // "" é sem filtro.
  value: string;
  options: IToolbarOption[];
  onChange: (value: string) => void;
}

export interface IToolbarColumn {
  id: string;
  label: string;
}

export interface IColumnsMenuProps {
  columns: IToolbarColumn[];
  hiddenColumnIds: string[];
  onHiddenColumnIdsChange: (hiddenColumnIds: string[]) => void;
}

export interface IDataTableToolbarProps extends IColumnsMenuProps {
  search: string;
  // Chamado quando a pessoa para de digitar, sem espaço nas pontas.
  onSearchChange: (search: string) => void;
  searchLabel: string;
  filters?: IToolbarFilter[];
  // Limpa busca e filtros em uma mudança só.
  onClear: () => void;
}
