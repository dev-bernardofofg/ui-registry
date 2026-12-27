# ui-registry

Registry privado do shadcn com campos de formulário prontos: React Hook Form (`Controller`) + `Field` do shadcn.

## Alvo único

Radix, Tailwind v4, React 19, zod 4 e React Hook Form 7 (7.55 ou superior). Projeto com Base UI, Tailwind v3 ou zod 3 não é suportado.

## Itens

| Item | Versão | O que é |
|---|---|---|
| `form-text-field` | 0.1.0 | `Input` com label, descrição e erro |
| `form-select-field` | 0.1.0 | `Select` com label, descrição e erro |

Os arquivos caem em `<components>/form/`, conforme os aliases do `components.json` do projeto.

## Instalar

O repo é privado: rode `gh auth login` uma vez na máquina. Sempre fixe a tag.

```bash
npx shadcn@latest add dev-bernardofofg/ui-registry/form-text-field#v0.1.0
npm install zod@^4 @hookform/resolvers
```

Para usar os dois itens, instale no mesmo comando:

```bash
npx shadcn@latest add dev-bernardofofg/ui-registry/form-text-field#v0.1.0 dev-bernardofofg/ui-registry/form-select-field#v0.1.0
```

Em projeto com `"rsc": false` (Vite), instalar o segundo item depois faz a CLI 4.24.1 perguntar se sobrescreve `ui/field.tsx`, mesmo com `--yes`. A única diferença é a linha `"use client"`. Responda `n`: o resto do item é instalado. Sem terminal interativo a instalação para no meio; nesse caso use `yes n | npx shadcn@latest add ...`.

## Atualizar

> O `--diff` com tag foi testado na `v0.1.0`. Atualizar de uma versão para outra ainda não foi testado: a `v0.2.0` não existe.

**Nunca use `--overwrite`**: ele apaga as alterações locais do projeto, inclusive em `components/ui`. Veja a diferença antes e aplique à mão o que interessa. Exemplo de quem está na `v0.1.0` e quer a `v0.2.0`:

```bash
npx shadcn@latest add dev-bernardofofg/ui-registry/form-text-field#v0.2.0 --diff
```

## Uso

```tsx
const schema = z.object({
  email: z.email("E-mail inválido"),
  state: z.string().min(1, "Escolha o estado"),
});

const form = useForm({
  resolver: zodResolver(schema),
  defaultValues: { email: "", state: "" },
});

<FormTextField control={form.control} name="email" label="E-mail" type="email" />
<FormSelectField
  control={form.control}
  name="state"
  label="Estado"
  placeholder="Selecione"
  options={STATE_OPTIONS}
/>
```

- Todo campo precisa de `defaultValues`. No select, `""` mostra o placeholder.
- O valor dos dois campos é sempre string: `name` só aceita campo string (ou string opcional). Para número, use `z.string().transform(Number)`. `z.coerce` não serve: a entrada dele é `unknown` e o `tsc` rejeita.

## MCP do shadcn

No projeto que vai consumir (precisa ter `components.json`):

```bash
npx shadcn@latest mcp init --client claude
```

Passe o endereço do repo no parâmetro `registries` das tools do MCP:

```json
{ "registries": ["dev-bernardofofg/ui-registry"], "query": "form" }
```

Exemplo de pedido ao agente: "busque `form` no registry `dev-bernardofofg/ui-registry` com o MCP do shadcn".

Não coloque `owner/repo` no campo `registries` do `components.json`: a CLI 4.24.1 rejeita. Esse campo só aceita chave `@nome` com URL contendo `{name}`.

## Manter

- A versão do item fica no topo de cada arquivo (`// ui-registry: <item> v<versão>`) e em `meta.version` no `registry.json`. Mudou o item, atualize todos e crie uma tag nova.
- No `.ts`, o comentário de versão vem depois dos imports: a CLI remove comentário na primeira linha do arquivo.
- Valide antes de publicar: `npx shadcn@latest registry validate`.
