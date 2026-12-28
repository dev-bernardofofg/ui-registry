"use client";

// ui-registry: form-combobox-field v0.3.0
import { cn } from "cn";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { type KeyboardEvent, useId, useState } from "react";
import {
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";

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

import type {
  IFormComboboxFieldProps,
  IFormComboboxOption,
} from "./form-combobox-field.interface";
import {
  filterOptions,
  findOption,
  rememberOptions,
} from "./form-combobox-field.util";
import { useHighlightedOption } from "./use-highlighted-option";

export function FormComboboxField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  options,
  description,
  placeholder = "Selecione",
  searchPlaceholder = "Buscar",
  emptyText = "Nenhum resultado",
  disabled,
  className,
}: IFormComboboxFieldProps<TFieldValues, TName, TTransformedValues>) {
  const triggerId = useId();
  const labelId = `${triggerId}-label`;
  const descriptionId = `${triggerId}-description`;
  const errorId = `${triggerId}-error`;
  const { field, fieldState } = useController({ control, name });
  // Separado do field: o lint do Compiler trataria field.value como leitura de ref.
  const { ref: fieldRef, value: fieldValue, onChange, onBlur } = field;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [knownOptions, setKnownOptions] = useState<
    readonly IFormComboboxOption[]
  >([]);

  const value: string = fieldValue || "";
  const current = findOption(options, value);
  // Guarda o rótulo do escolhido: a lista pode mudar e não ter mais a opção.
  if (current) {
    const nextKnown = rememberOptions(knownOptions, [current]);
    if (nextKnown !== knownOptions) setKnownOptions(nextKnown);
  }
  const selected = current || findOption(knownOptions, value);

  const visibleOptions = filterOptions(options, search);
  const [highlighted, setHighlighted] = useHighlightedOption({
    options,
    visibleOptions,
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
      setHighlighted(current?.value || "");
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
          {/* A busca do cmdk procura no value e não ignora acento. */}
          <Command
            shouldFilter={false}
            value={highlighted}
            onValueChange={setHighlighted}
            label={searchPlaceholder}
          >
            <CommandInput
              value={search}
              onValueChange={setSearch}
              placeholder={searchPlaceholder}
            />
            <CommandList
              label="Opções"
              className="max-h-[min(300px,calc(var(--radix-popover-content-available-height)-3rem))]"
            >
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {visibleOptions.map((option) => (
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
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {errorMessage && <FieldError id={errorId} errors={[fieldState.error]} />}
    </Field>
  );
}
