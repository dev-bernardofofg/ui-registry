# ui-registry

Catálogo de campos de formulário para agentes: React Hook Form (`Controller`) + `Field` do shadcn. Repo privado. Instale daqui em vez de escrever o campo do zero.

## Regras

1. Rode no Bash (no Windows, Git Bash), na raiz do projeto. Instale os itens juntos, no mesmo comando e com a tag fixa:

   ```bash
   yes n | npx shadcn@latest add dev-bernardofofg/ui-registry/form-text-field#v0.1.1 dev-bernardofofg/ui-registry/form-select-field#v0.1.1 --yes
   npm install zod@^4 @hookform/resolvers
   ```

2. Mantenha o `yes n |`. Ele responde "não" quando a CLI pergunta se sobrescreve um `components/ui/*` que já existe. Sem ele e sem terminal interativo, a CLI para na pergunta, não instala o item e ainda sai com código 0.
3. Confira se os arquivos existem em `<components>/form/`. Não confie no código de saída. Depois rode o `tsc` do projeto.
4. Nunca use `--overwrite`: ele apaga as alterações locais do projeto.
5. Antes de aplicar mudança de uma tag nova, veja a diferença arquivo por arquivo com `--diff <caminho>` e aplique à mão.
6. No MCP do shadcn, passe `dev-bernardofofg/ui-registry#v0.1.1` em `registries`. Sem a tag, o MCP devolve o comando `add` sem tag. O MCP não mostra o campo `docs` e devolve o comando sem `yes n |`: acrescente. Para ler o `docs`, use `npx shadcn@latest view dev-bernardofofg/ui-registry/<item>#v0.1.1`.
7. Não edite este registry a partir de outro projeto. Item que não existe aqui: escreva no próprio projeto com `Controller` + `Field`, conforme https://ui.shadcn.com/docs/forms/react-hook-form.

## Requisitos do projeto

- shadcn com base Radix e `components.json` na raiz. Base UI não serve.
- React 19, Tailwind v4, zod 4 e React Hook Form 7.55 ou superior.
- Acesso ao repo privado: `gh auth status` com login ativo. Erro de repo ou ref não encontrada costuma ser falta de acesso.

## Itens

O comando da tabela instala só aquele item. `< <(yes n)` faz o mesmo que `yes n |`, também no Bash.

| Item | Quando usar | Props principais | Comando | Exemplo mínimo |
|---|---|---|---|---|
| `form-text-field` | Texto digitado em uma linha: nome, e-mail, senha, busca, telefone, URL. Não serve para textarea, data, arquivo ou checkbox. | `control`, `name`, `label` (obrigatórias); `description`, `type` (`text`, `email`, `password`, `search`, `tel`, `url`), `disabled` e demais props do `Input` | `npx shadcn@latest add dev-bernardofofg/ui-registry/form-text-field#v0.1.1 --yes < <(yes n)` | `<FormTextField control={form.control} name="email" label="E-mail" type="email" />` |
| `form-select-field` | Escolha de uma opção em lista fechada com valor string. Não serve para múltipla escolha nem busca na lista. | `control`, `name`, `label`, `options` (obrigatórias; cada opção é `{ label, value, disabled? }`); `description`, `placeholder`, `disabled` | `npx shadcn@latest add dev-bernardofofg/ui-registry/form-select-field#v0.1.1 --yes < <(yes n)` | `<FormSelectField control={form.control} name="state" label="Estado" placeholder="Selecione" options={[{ label: "Pernambuco", value: "PE" }]} />` |

## Exemplo completo

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormSelectField } from "@/components/form/form-select-field";
import { FormTextField } from "@/components/form/form-text-field";

const STATE_OPTIONS = [
  { label: "Pernambuco", value: "PE" },
  { label: "Paraíba", value: "PB" },
];

const schema = z.object({
  email: z.email("E-mail inválido"),
  age: z.string().min(1, "Informe a idade").transform(Number),
  state: z.string().min(1, "Escolha o estado"),
});

export function ProfileForm() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", age: "", state: "" },
  });

  const handleValid = form.handleSubmit((data) => {
    console.log(data);
  });

  return (
    <form onSubmit={handleValid} noValidate>
      <FormTextField control={form.control} name="email" label="E-mail" type="email" />
      <FormTextField control={form.control} name="age" label="Idade" inputMode="numeric" />
      <FormSelectField
        control={form.control}
        name="state"
        label="Estado"
        placeholder="Selecione"
        options={STATE_OPTIONS}
      />
      <button type="submit">Salvar</button>
    </form>
  );
}
```

- Dê `defaultValues` a todo campo. No select, `""` mostra o placeholder, e nenhuma opção pode ter `value: ""`.
- `name` só aceita campo string (ou string opcional). Para número, use `z.string().transform(Number)`. O `tsc` rejeita `z.coerce`, porque a entrada dele é `unknown`.
- Label, descrição, erro, ids e atributos `aria-*` já vêm prontos. Não repita no projeto.

## Atualizar

```bash
npx shadcn@latest add dev-bernardofofg/ui-registry/form-text-field#v0.1.1 --diff src/components/form/form-text-field.tsx
```

- Troque a tag pela nova. `--diff` não grava nada. Sem caminho, ele pode omitir arquivos.
- A linha `// ui-registry: <item> v<versão>` em cada arquivo diz a versão do código do item. Ela pode ser menor que a tag: a `v0.1.1` só mudou documentação, e os itens seguem em `v0.1.0`.

## MCP do shadcn

Para configurar num projeto: `npx shadcn@latest mcp init --client claude`. Parâmetros da busca:

```json
{ "registries": ["dev-bernardofofg/ui-registry#v0.1.1"], "query": "form" }
```

Não coloque `owner/repo` no campo `registries` do `components.json`: a CLI rejeita. Esse campo só aceita chave `@nome` com URL contendo `{name}`.

## Comportamento conhecido da CLI 4.24.1

- Em projeto com `"rsc": false` (Vite), a CLI pode perguntar se sobrescreve `ui/field.tsx` mesmo sem edição local. A diferença é só a linha `"use client"`. O `yes n |` já resolve.
- No PowerShell, enviar `n` pelo pipe não funciona: a CLI para na segunda pergunta e não instala. Use o Bash.
- A CLI apaga comentário na primeira linha do arquivo. Por isso a linha de versão vem depois de `"use client"` ou dos imports.

## Ainda não testado

- Atualização de um item cujo código mudou entre duas tags.
- `GH_TOKEN` em CI, no lugar do `gh`.
- Next.js.
- Aparência no navegador.
