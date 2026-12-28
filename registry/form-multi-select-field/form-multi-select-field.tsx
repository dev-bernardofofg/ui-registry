"use client";

// ui-registry: form-multi-select-field v0.3.0
import { cn } from "cn";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import { type KeyboardEvent, type MouseEvent, useId, useState } from "react";
import {
  type FieldPathByValue,
  type FieldValues,
  get,
  useController,
} from "react-hook-form";

import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";
import {
  filterOptions,
  findOption,
  rememberOptions,
} from "@/components/form/form-combobox-field.util";
import { useHighlightedOption } from "@/components/form/use-highlighted-option";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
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

import type { IFormMultiSelectFieldProps } from "./form-multi-select-field.interface";
import {
  toCountText,
  toFieldMessages,
  toggleValue,
} from "./form-multi-select-field.util";

export function FormMultiSelectField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string[] | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  options,
  max,
  description,
  placeholder = "Selecione",
  searchPlaceholder = "Buscar",
  emptyText = "Nenhum resultado",
  disabled,
  className,
}: IFormMultiSelectFieldProps<TFieldValues, TName, TTransformedValues>) {
  const triggerId = useId();
  const labelId = `${triggerId}-label`;
  const descriptionId = `${triggerId}-description`;
  const errorId = `${triggerId}-error`;
  const { field, fieldState, formState } = useController({ control, name });
  // Separado do field: o lint do Compiler trataria field.value como leitura de ref.
  const { ref: fieldRef, value: fieldValue, onChange, onBlur } = field;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [knownOptions, setKnownOptions] = useState<
    readonly IFormComboboxOption[]
  >([]);

  const value: string[] = fieldValue || [];
  // Guarda o rótulo dos escolhidos: a lista pode mudar e não ter mais a opção.
  const nextKnown = rememberOptions(
    knownOptions,
    options.filter((option) => value.includes(option.value)),
  );
  if (nextKnown !== knownOptions) setKnownOptions(nextKnown);
  const toLabel = (entry: string) =>
    findOption(nextKnown, entry)?.label || entry;

  const visibleOptions = filterOptions(options, search);
  const [highlighted, setHighlighted] = useHighlightedOption({
    options,
    visibleOptions,
    isOpen,
  });

  const isFull = max !== undefined && value.length >= max;
  const isDisabled = Boolean(disabled || field.disabled);
  const messages = toFieldMessages(fieldState.error);
  const describedBy: string[] = [];
  if (description) describedBy.push(descriptionId);
  if (messages.length > 0) describedBy.push(errorId);

  const handleToggle = (option: string) => {
    onChange(
      toggleValue({
        options,
        value,
        initialValue: get(formState.defaultValues, name),
        option,
      }),
    );
  };

  // O botão some junto com a etiqueta: sem isto, o foco iria para o body.
  const handleRemove = (
    event: MouseEvent<HTMLButtonElement>,
    option: string,
  ) => {
    const list = event.currentTarget.closest("ul");
    const buttons = Array.from(
      list?.querySelectorAll<HTMLButtonElement>("button:enabled") || [],
    );
    const position = buttons.indexOf(event.currentTarget);
    let nextFocus: HTMLButtonElement | null | undefined =
      buttons[position + 1] || buttons[position - 1];
    if (!nextFocus) {
      nextFocus = event.currentTarget
        .closest("[data-slot=field]")
        ?.querySelector("button");
    }
    nextFocus?.focus();
    handleToggle(option);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setSearch("");
      setHighlighted("");
    }
    setIsOpen(nextOpen);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    handleOpenChange(true);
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
            <span
              className={cn(
                "truncate",
                value.length === 0 && "text-muted-foreground",
              )}
            >
              {value.length === 0 ? placeholder : toCountText(value.length)}
            </span>
            <ChevronsUpDownIcon className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) p-0"
          aria-labelledby={labelId}
        >
          {/* A busca do cmdk procura no value e não ignora acento. */}
          <Command
            shouldFilter={false}
            value={highlighted}
            onValueChange={setHighlighted}
            label={searchPlaceholder}
            className="h-auto"
          >
            <CommandInput
              value={search}
              onValueChange={setSearch}
              placeholder={searchPlaceholder}
            />
            <CommandList
              label="Opções"
              aria-multiselectable
              className="max-h-[min(300px,calc(var(--radix-popover-content-available-height)-5rem))]"
            >
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {visibleOptions.map((option) => {
                  const isSelected = value.includes(option.value);
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      disabled={option.disabled || (isFull && !isSelected)}
                      onSelect={() => handleToggle(option.value)}
                      // No cmdk, aria-selected é a opção em destaque, e não a escolhida.
                      aria-checked={isSelected}
                    >
                      <span className="min-w-0 flex-1 break-words">
                        {option.label}
                      </span>
                      {isSelected && <CheckIcon />}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
          {max !== undefined && (
            <p
              role="status"
              className="border-t px-3 py-2 text-xs text-muted-foreground"
            >
              {isFull
                ? `Limite de ${max} atingido`
                : `${value.length} de ${max}`}
            </p>
          )}
        </PopoverContent>
      </Popover>
      {/* Fora do botão que abre a lista: botão dentro de botão é HTML inválido e abriria a lista. */}
      {value.length > 0 && (
        <ul aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
          {value.map((entry) => (
            <li key={entry} className="max-w-full">
              <Badge
                variant="secondary"
                className="max-w-full overflow-visible py-0 pr-0"
              >
                <span className="truncate">{toLabel(entry)}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="rounded-full"
                  // Travada na lista, não daria para escolher de novo.
                  disabled={isDisabled || findOption(options, entry)?.disabled}
                  aria-label={`Remover ${toLabel(entry)}`}
                  onClick={(event) => handleRemove(event, entry)}
                >
                  <XIcon />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {messages.length > 0 && <FieldError id={errorId} errors={messages} />}
    </Field>
  );
}
