# ui-registry

Catálogo público de itens shadcn para agentes: campos de formulário com React Hook Form (`Controller`) + `Field`, formatação de dados brasileiros e um formulário completo. Instale daqui em vez de escrever do zero.

A galeria mostra cada item com estados, código, comando e um botão que copia a instrução para o agente. Para abrir na sua máquina: `npm ci` e `npm run dev`. Link de um item: `/#<item>`, por exemplo `/#form-text-field`.

## Qual item usar

| Preciso de | Item |
|---|---|
| Texto digitado em uma linha: nome, e-mail, senha, busca, telefone, URL | `form-text-field` |
| Escolha de uma opção em lista fechada | `form-select-field` |
| Exibir moeda, data, CPF, CNPJ ou telefone no formato brasileiro | `format-br` |
| Validar CPF, CNPJ (numérico ou alfanumérico), telefone com DDD ou data ISO | `format-br` |
| Tirar a máscara de documento ou telefone antes de enviar | `format-br` |
| Formulário novo, com validação e formatação já ligadas | `form-example` |
| Textarea, data, arquivo, checkbox, múltipla escolha, busca na lista ou máscara durante a digitação | Não existe aqui: veja a regra 7 |

## Regras

1. Rode no Bash (no Windows, Git Bash), na raiz do projeto. Instale os itens juntos, no mesmo comando e com a tag fixa:

   ```bash
   yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.2.0 dev-bernardofofg/ui-registry/form-select-field#v0.2.0 --yes
   npm install zod@^4 @hookform/resolvers
   ```

2. Mantenha o `yes n |`. Ele responde "não" quando a CLI pergunta se sobrescreve um arquivo que já existe. Sem ele e sem terminal interativo, a CLI para na pergunta, não instala o item e ainda sai com código 0.
3. Confira se os arquivos existem: campos em `<components>/form/`, exemplo em `<components>/form-example/`, `format-br` em `<lib>/`. Não confie no código de saída. Confira também a linha `// ui-registry: <item> v0.2.0` em cada um: outra versão significa que o projeto já tinha o arquivo e o `yes n |` manteve o antigo (veja a regra 5). Depois rode o `tsc` do projeto.
4. Nunca use `--overwrite`: ele apaga as alterações locais do projeto.
5. Antes de aplicar mudança de uma tag nova, veja a diferença arquivo por arquivo com `--diff <caminho>` e aplique à mão.
6. No MCP do shadcn, passe `dev-bernardofofg/ui-registry#v0.2.0` em `registries`. Sem a tag, o MCP devolve o comando `add` sem tag. O MCP não mostra o campo `docs` e devolve o comando sem `yes n |` e com a CLI em outra versão: use o comando da tabela abaixo. Para ler o `docs`, use `npx shadcn@4.24.1 view dev-bernardofofg/ui-registry/<item>#v0.2.0`.
7. Não edite este registry a partir de outro projeto. Campo que não existe aqui: escreva no próprio projeto com `Controller` + `Field`, conforme https://ui.shadcn.com/docs/forms/react-hook-form.

## Requisitos do projeto

- shadcn com base Radix e `components.json` na raiz. Base UI não serve.
- React 19, Tailwind v4, zod 4 e React Hook Form 7.55 ou superior.
- `format-br` só precisa de `components.json` na raiz e TypeScript com lib ES2020 ou superior.

O repo é público: não precisa de login no GitHub.

## Itens

O comando da tabela instala só aquele item. `< <(yes n)` faz o mesmo que `yes n |`, também no Bash.

| Item | Uso principal | Comando | Exemplo mínimo |
|---|---|---|---|
| `form-text-field` | `control`, `name`, `label` (obrigatórias); `description`, `type` (`text`, `email`, `password`, `search`, `tel`, `url`), `disabled` e demais props do `Input` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.2.0 --yes < <(yes n)` | `<FormTextField control={form.control} name="email" label="E-mail" type="email" />` |
| `form-select-field` | `control`, `name`, `label`, `options` (obrigatórias; cada opção é `{ label, value, disabled? }`); `description`, `placeholder`, `disabled` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-select-field#v0.2.0 --yes < <(yes n)` | `<FormSelectField control={form.control} name="state" label="Estado" placeholder="Selecione" options={[{ label: "Pernambuco", value: "PE" }]} />` |
| `format-br` | `formatCurrency`, `formatDate`, `formatCpf`, `formatCnpj`, `formatPhone`; `isValidDate`, `isValidCpf`, `isValidCnpj`, `isValidPhone`; `normalizeDocument`, `normalizePhone` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/format-br#v0.2.0 --yes < <(yes n)` | `formatCpf("11144477735")` |
| `form-example` | `onSubmit`, que recebe os dados validados e sem máscara e devolve uma Promise. Instala os outros três itens, o zod e os resolvers | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-example#v0.2.0 --yes < <(yes n)` | `<FormExample onSubmit={saveCustomer} />` |

### Campos

- Dê `defaultValues` a todo campo. No select, `""` mostra o placeholder, e nenhuma opção pode ter `value: ""`.
- `name` só aceita campo string (ou string opcional). Para número, use `z.string().trim().min(1, "Informe a idade").transform(Number).pipe(z.number("Idade inválida"))`: sem o `min`, vazio vira 0, e sem o `pipe`, texto vira `NaN`. O `tsc` rejeita `z.coerce.number()`, porque a entrada dele é `unknown`. `z.coerce.number<string>()` compila, mas vazio vira 0.
- Label, descrição, erro, ids e atributos `aria-*` já vêm prontos. Não repita no projeto.

### `format-br`

- Formatar não valida. Validar não formata.
- Valor vazio devolve `""`. Texto que não dá para formatar volta sem mudança.
- CNPJ pode ter letras desde 31/07/2026, conforme a [Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico). Guarde como texto e não filtre só dígitos.
- `formatDate` aceita data ISO (`2026-03-10`) ou instante com `Z` ou deslocamento. O fuso padrão é `America/Sao_Paulo`, igual no servidor e no navegador. Instante sem deslocamento é inválido, porque o dia mudaria de máquina para máquina.
- Data pura que a API manda como meia-noite UTC (`1990-05-20T00:00:00.000Z`) pede `formatDate(value, "UTC")`. No fuso padrão, sai o dia anterior: 19/05/1990.
- Telefone com código de outro país (`+51 987 654 321`) é inválido e volta sem mudança.
- `formatCurrency` recebe reais, não centavos, e usa espaço inquebrável (U+00A0) depois de `R$`.
- A validação confere dígitos e formato. Ela não prova que o documento ou o telefone existe.

### `form-example`

Fluxo: o schema valida e tira a máscara, `onSubmit` recebe o dado limpo e o mapper formata para exibir. Adapte `form-example.schema.ts`, `form-example.constant.ts` e `form-example.mapper.ts` juntos. O código está em `registry/form-example/`.

`onSubmit` deve rejeitar quando o envio falha: o formulário mostra um alerta e mantém o que foi digitado. Com TanStack Query, passe `mutateAsync`, não `mutate`. Se você capturar o erro para registrar, lance de novo.

## Cores

Os itens usam só tokens semânticos (`primary`, `border`, `destructive`...) e herdam o tema do projeto. A galeria tem três temas (neutro, frio e quente) e copia as variáveis de `:root` e `.dark`. Troque os valores no arquivo onde o projeto já define esses blocos. Não existe tema instalável: com `--yes`, a CLI trocaria as cores do projeto sem avisar.

## Atualizar

```bash
npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.2.0 --diff src/components/form/form-text-field.tsx
```

- Troque a tag pela nova. `--diff` não grava nada. Sem caminho, ele pode omitir arquivos.
- A linha `// ui-registry: <item> v<versão>` em cada arquivo diz de qual tag ele veio. Todos os itens têm a mesma versão da tag, mesmo quando o código não mudou.

## MCP do shadcn

Para configurar num projeto: `npx shadcn@4.24.1 mcp init --client claude`. Parâmetros da busca:

```json
{ "registries": ["dev-bernardofofg/ui-registry#v0.2.0"], "query": "form" }
```

Não coloque `owner/repo` no campo `registries` do `components.json`: a CLI rejeita. Esse campo só aceita chave `@nome` com URL contendo `{name}`.

## Comportamento conhecido da CLI 4.24.1

- Em projeto com `"rsc": false` (Vite), a CLI pode perguntar se sobrescreve `ui/field.tsx` mesmo sem edição local. A diferença é só a linha `"use client"`. O `yes n |` já resolve.
- No PowerShell, enviar `n` pelo pipe não funciona: a CLI para na segunda pergunta e não instala. Use o Bash.
- A CLI apaga comentário na primeira linha do arquivo. Por isso a linha de versão nunca é a primeira: vem depois de `"use client"`, dos imports ou da primeira declaração.
- Dependência entre itens daqui precisa ser `dev-bernardofofg/ui-registry/<item>#<tag>`. Com o nome solto, `registry validate` passa e a instalação falha.

## Manter este repo

Para criar um item: código em `registry/<item>/`, entrada em `registry.json` (`description` começa com "Usar quando", `categories`, `meta.version` e `meta.requirements`), demo em `src/demos/<item>.demo.tsx` e linha nas tabelas deste README.

Para publicar uma versão:

1. Troque a versão em `package.json`, `registry.json`, na linha `// ui-registry:` dos arquivos e nos comandos deste README. `npm run check` aponta o que faltou.
2. Faça o commit. O próximo passo recusa mudança sem commit, porque a tag não a levaria.
3. Rode `npm run release -- v0.2.0`, com a tag nova. O script não cria nem envia a tag. Ele valida git, versão, demos, `registry validate`, `tsc`, testes, build e a instalação de cada item em projeto `new-york` vazio, com lib ES2020 e ES2023.
4. Crie a tag, envie e leve o branch `release` para o commit da tag. A Vercel publica a galeria a partir dele.
5. Instale `form-example` pela tag publicada em um projeto vazio. Antes da tag, o script só consegue testar por JSON local.

Vercel: `vercel.json` desliga o deploy da `main`. O branch de produção não pode ser definido em arquivo: em Settings > Environments > Production > Branch Tracking, use `release`.

## Ainda não testado

- Atualização de um item cujo código mudou entre duas tags.
- Next.js.
