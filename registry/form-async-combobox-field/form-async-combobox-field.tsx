"use client";

// ui-registry: form-async-combobox-field v0.4.0
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import {
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";

import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";
import {
  findOption,
  rememberOptions,
} from "@/components/form/form-combobox-field.util";
import { useHighlightedOption } from "@/components/form/use-highlighted-option";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";

import {
  EMPTY_OPTIONS,
  SEARCH_DELAY_MS,
} from "./form-async-combobox-field.constant";
import type { IFormAsyncComboboxFieldProps } from "./form-async-combobox-field.interface";

export function FormAsyncComboboxField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  queryKey,
  queryFn,
  selectedOption,
  description,
  placeholder = "Selecione",
  searchPlaceholder = "Buscar",
  emptyText = "Nenhum resultado",
  errorText = "Não foi possível buscar.",
  disabled,
  className,
}: IFormAsyncComboboxFieldProps<TFieldValues, TName, TTransformedValues>) {
  const triggerId = useId();
  const labelId = `${triggerId}-label`;
  const descriptionId = `${triggerId}-description`;
  const errorId = `${triggerId}-error`;
  const searchRef = useRef<HTMLInputElement>(null);
  const { field, fieldState } = useController({ control, name });
  // Separado do field: o lint do Compiler trataria field.value como leitura de ref.
  const { ref: fieldRef, value: fieldValue, onChange, onBlur } = field;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [delayedSearch, setDelayedSearch] = useState("");
  const [knownOptions, setKnownOptions] = useState<
    readonly IFormComboboxOption[]
  >([]);

  const typedSearch = search.trim();
  useEffect(() => {
    const timer = setTimeout(
      () => setDelayedSearch(typedSearch),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [typedSearch]);

  // Limpar a busca vale na hora.
  let activeSearch = delayedSearch;
  if (!typedSearch) activeSearch = "";

  const { data, fetchStatus, isPending, isError, refetch } = useQuery({
    // A busca na chave separa as respostas: a atrasada não troca o resultado da atual.
    queryKey: [...queryKey, activeSearch],
    queryFn: ({ signal }) => queryFn({ search: activeSearch, signal }),
    enabled: isOpen,
  });

  // Até a resposta certa chegar, a lista some: Enter escolheria um resultado da busca anterior.
  // Sem internet, o TanStack Query pausa a busca em vez de falhar.
  const isPaused = fetchStatus === "paused";
  const isSearching = typedSearch !== activeSearch || (isPending && !isPaused);
  let options = EMPTY_OPTIONS;
  if (!isSearching && data) options = data;
  const hasFailed = !isSearching && (isError || isPaused) && !data;
  const isEmpty = !isSearching && !hasFailed && options.length === 0;

  const value: string = fieldValue || "";
  const current = findOption(options, value);
  // Guarda o rótulo do escolhido: a próxima busca pode não trazer a opção.
  if (current) {
    const nextKnown = rememberOptions(knownOptions, [current]);
    if (nextKnown !== knownOptions) setKnownOptions(nextKnown);
  }
  let selected = current || findOption(knownOptions, value);
  // Vem do registro carregado: vence o rótulo que uma busca antiga deixou.
  if (selectedOption?.value === value) selected = selectedOption;

  const [highlighted, setHighlighted] = useHighlightedOption({
    options,
    visibleOptions: options,
    isOpen,
  });

  const isDisabled = Boolean(disabled || field.disabled);
  const errorMessage = fieldState.error?.message;
  const describedBy: string[] = [];
  if (description) describedBy.push(descriptionId);
  if (errorMessage) describedBy.push(errorId);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setSearch("");
      setHighlighted("");
    }
    setIsOpen(nextOpen);
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    handleOpenChange(true);
  };

  const handleRetry = () => {
    // O botão some ao buscar de novo, e o foco iria com ele.
    searchRef.current?.focus();
    void refetch();
  };

  // Abrir a lista também tira o foco do botão: sem o filtro, validaria antes da escolha.
  const handleBlur = () => {
    if (!isOpen) onBlur();
  };

  return (
    <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
      <FieldLabel id={labelId} htmlFor={triggerId}>
        {label}
      </FieldLabel>
      {/* Sem modal, no radix-ui 1.4 a lista não rola com o mouse dentro de um Dialog. */}
      <Popover modal open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            ref={fieldRef}
            id={triggerId}
            type="button"
            variant="outline"
            role="combobox"
            disabled={isDisabled}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={cn(
              "min-w-0 justify-between px-3 font-normal text-foreground dark:aria-invalid:border-destructive",
              className,
            )}
            aria-invalid={fieldState.invalid}
            aria-describedby={describedBy.join(" ") || undefined}
          >
            <span className={cn("truncate", !value && "text-muted-foreground")}>
              {selected?.label || value || placeholder}
            </span>
            <ChevronsUpDownIcon className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) p-0"
          aria-labelledby={labelId}
        >
          {/* Quem filtra é a API: o filtro do cmdk esconderia resultado dela. */}
          <Command
            shouldFilter={false}
            value={highlighted}
            onValueChange={setHighlighted}
            label={searchPlaceholder}
            className="h-auto"
          >
            <CommandInput
              ref={searchRef}
              value={search}
              onValueChange={setSearch}
              placeholder={searchPlaceholder}
            />
            <CommandList
              label="Opções"
              aria-busy={isSearching}
              className="max-h-[min(300px,calc(var(--radix-popover-content-available-height)-3rem))]"
            >
              {options.length > 0 && (
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      disabled={option.disabled}
                      onSelect={() => handleSelect(option.value)}
                      // No cmdk, aria-selected é a opção em destaque, e não a escolhida.
                      aria-checked={option.value === value}
                    >
                      <span className="min-w-0 flex-1 break-words">
                        {option.label}
                      </span>
                      {option.value === value && <CheckIcon />}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
          {/* Fora do Command, que toma o Enter e impediria o botão pelo teclado. */}
          <div role="status" className="text-center text-sm">
            {isSearching && (
              <p className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
                <Spinner role="presentation" aria-hidden />
                Buscando
              </p>
            )}
            {isEmpty && <p className="py-6">{emptyText}</p>}
            {hasFailed && (
              <div className="flex flex-col items-center gap-3 p-6">
                <p>{errorText}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                >
                  Tentar de novo
                </Button>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {errorMessage && <FieldError id={errorId} errors={[fieldState.error]} />}
    </Field>
  );
}
