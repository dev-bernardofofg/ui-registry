"use client";

// ui-registry: search-input v0.4.0
import { SearchIcon, XIcon } from "lucide-react";
import {
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

import {
  CLEAR_LABEL,
  GROUP_SELECTOR,
  NO_SENT_TEXTS,
  SEARCH_DELAY_MS,
  SEARCH_LABEL,
} from "./search-input.constant";
import type { ISearchInputProps } from "./search-input.interface";

export function SearchInput({
  value,
  onChange,
  delay = SEARCH_DELAY_MS,
  label = SEARCH_LABEL,
  placeholder = label,
  disabled,
  readOnly,
  className,
  onBlur,
  ...inputProps
}: ISearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  const [isComposing, setIsComposing] = useState(false);
  const [lastValue, setLastValue] = useState(value);
  // O que saiu daqui e ainda não voltou em value.
  const [sentTexts, setSentTexts] = useState(NO_SENT_TEXTS);

  if (value !== lastValue) {
    setLastValue(value);
    const position = sentTexts.lastIndexOf(value);
    setSentTexts(sentTexts.slice(position + 1));
    // Veio de fora: Voltar do navegador, limpar filtros. O eco do que foi digitado não mexe no campo.
    if (position === -1) {
      setText(value);
      setSentTexts(NO_SENT_TEXTS);
    }
  }

  const search = text.trim();
  // value com espaço na ponta não pode disparar busca ao abrir a tela.
  const [lastSent = value.trim()] = sentTexts.slice(-1);

  const send = (next: string) => {
    if (next === lastSent) return;
    // Antes de marcar: se o projeto lançar erro, Enter tenta de novo.
    onChange(next);
    setSentTexts([...sentTexts, next]);
  };

  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });

  useEffect(() => {
    if (isComposing || search === lastSent) return;
    const timer = window.setTimeout(() => sendRef.current(search), delay);
    return () => window.clearTimeout(timer);
  }, [search, lastSent, delay, isComposing]);

  const handleChange = ({ target: input }: ChangeEvent<HTMLInputElement>) => {
    setText(input.value);
    if (!input.value) send("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Durante a composição, Enter só confirma a palavra.
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    // Dentro de um <form>, enviaria o formulário.
    event.preventDefault();
    send(search);
  };

  // Sem isto, a espera acabaria no meio da navegação do link clicado, e mudar a URL ali a cancela.
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    const isLeaving = !event.currentTarget
      .closest(GROUP_SELECTOR)
      ?.contains(event.relatedTarget);
    if (isLeaving && !isComposing) send(search);
  };

  const handleClear = () => {
    setText("");
    send("");
    inputRef.current?.focus();
  };

  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        enterKeyHint="search"
        autoComplete="off"
        {...inputProps}
        ref={inputRef}
        type="search"
        disabled={disabled}
        readOnly={readOnly}
        aria-label={label}
        placeholder={placeholder}
        // O Chrome desenha o próprio botão de limpar.
        className="[&::-webkit-search-cancel-button]:hidden"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onCompositionStart={() => setIsComposing(true)}
        onCompositionEnd={() => setIsComposing(false)}
      />
      {text && !disabled && !readOnly && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={CLEAR_LABEL}
            onClick={handleClear}
          >
            <XIcon aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
