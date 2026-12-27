# ui-registry

Catálogo público de itens shadcn para agentes: campos de formulário com React Hook Form (`Controller`) + `Field`, formatação de dados brasileiros e um formulário completo. Instale daqui em vez de escrever do zero.

Galeria: https://ui-registry-ten.vercel.app. O índice tem busca e filtro por categoria. Cada item tem uma página em `/itens/<item>`, por exemplo https://ui-registry-ten.vercel.app/itens/form-text-field, com estados, código, comando, dependências e um botão que copia a instrução para o agente. Para abrir na sua máquina: `npm ci` e `npm run dev`.

## Qual item usar

| Preciso de | Item |
|---|---|
| Texto digitado em uma linha: nome, e-mail, senha, busca, telefone, URL | `form-text-field` |
| O mesmo, com máscara a cada tecla: CPF, CNPJ, telefone | `form-text-field` com `mask`, mais `format-br` |
| Valor em reais digitado pela pessoa | `form-currency-field` |
| Texto longo, com mais de uma linha | `form-textarea-field` |
| Ligar ou desligar uma opção | `form-switch-field` |
| Escolha de uma opção em lista fechada | `form-select-field` |
| Exibir moeda, data, CPF, CNPJ ou telefone no formato brasileiro | `format-br` |
| Validar CPF, CNPJ (numérico ou alfanumérico), telefone com DDD ou data ISO | `format-br` |
| Tirar a máscara de documento ou telefone antes de enviar | `format-br` |
| Formulário novo, com máscara, validação e formatação já ligadas | `form-example` |
| Data, número que não é dinheiro, arquivo, checkbox, múltipla escolha ou busca na lista | Não existe aqui: veja a regra 8 |

## Regras

1. Se o projeto já tem campos de formulário ou formatadores próprios que atendem, use os dele e pare: não instale nada daqui. Os componentes de `ui/` do shadcn não contam como próprios.
2. Rode no Bash (no Windows, Git Bash), na raiz do projeto. Antes de instalar campo ou `form-example`, veja a versão do zod: se for a 3, pare e avise, sem atualizar. Instale os itens juntos, no mesmo comando e com a tag fixa:

   ```bash
   yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.3.0 dev-bernardofofg/ui-registry/form-select-field#v0.3.0 --yes
   ```

   Os campos também precisam de `zod@^4` e `@hookform/resolvers`. Instale só o que faltar, com o gerenciador do projeto (npm, pnpm, Yarn ou Bun).

3. Mantenha o `yes n |`. Ele responde "não" quando a CLI pergunta se sobrescreve um arquivo que já existe. Sem ele e sem terminal interativo, a CLI para na pergunta, não instala o item e ainda sai com código 0.
4. Confira se os arquivos existem: campos em `<components>/form/`, exemplo em `<components>/form-example/`, `format-br` em `<lib>/`. Não confie no código de saída. Confira também a linha `// ui-registry: <item> v0.3.0` em cada um: outra versão significa que o projeto já tinha o arquivo e o `yes n |` manteve o antigo (veja a regra 6). Depois rode o `tsc` do projeto.
5. Nunca use `--overwrite`: ele apaga as alterações locais do projeto.
6. Antes de aplicar mudança de uma tag nova, veja a diferença arquivo por arquivo com `--diff <caminho>` e aplique à mão.
7. No MCP do shadcn, passe `dev-bernardofofg/ui-registry#v0.3.0` em `registries`. Sem a tag, o MCP devolve o comando `add` sem tag. O MCP não mostra o campo `docs` e devolve o comando sem `yes n |` e com a CLI em outra versão: use o comando da tabela abaixo. Para ler o `docs`, use `npx shadcn@4.24.1 view dev-bernardofofg/ui-registry/<item>#v0.3.0`.
8. Não edite este registry a partir de outro projeto. Campo que não existe aqui: escreva no próprio projeto com `Controller` + `Field`, conforme https://ui.shadcn.com/docs/forms/react-hook-form.

## Requisitos do projeto

- shadcn com base Radix e `components.json` na raiz. Base UI não serve.
- React 19, Tailwind v4, zod 4 e React Hook Form 7.55 ou superior.
- `format-br` só precisa de `components.json` na raiz e TypeScript com lib ES2020 ou superior.

O repo é público: não precisa de login no GitHub.

## Itens

O comando da tabela instala só aquele item. `< <(yes n)` faz o mesmo que `yes n |`, também no Bash.

| Item | Uso principal | Comando | Exemplo mínimo |
|---|---|---|---|
| `form-text-field` | `control`, `name`, `label` (obrigatórias); `description`, `type` (`text`, `email`, `password`, `search`, `tel`, `url`), `mask`, `disabled` e demais props do `Input` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.3.0 --yes < <(yes n)` | `<FormTextField control={form.control} name="email" label="E-mail" type="email" />` |
| `form-select-field` | `control`, `name`, `label`, `options` (obrigatórias; cada opção é `{ label, value, disabled? }`); `description`, `placeholder`, `disabled`, `className` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-select-field#v0.3.0 --yes < <(yes n)` | `<FormSelectField control={form.control} name="state" label="Estado" placeholder="Selecione" options={[{ label: "Pernambuco", value: "PE" }]} />` |
| `form-currency-field` | `control`, `name`, `label` (obrigatórias); `description`, `disabled` e demais props do `Input`. Instala também o `format-br` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-currency-field#v0.3.0 --yes < <(yes n)` | `<FormCurrencyField control={form.control} name="price" label="Preço" />` |
| `form-textarea-field` | `control`, `name`, `label` (obrigatórias); `description`, `rows`, `disabled` e demais props do `Textarea` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-textarea-field#v0.3.0 --yes < <(yes n)` | `<FormTextareaField control={form.control} name="notes" label="Observações" />` |
| `form-switch-field` | `control`, `name`, `label` (obrigatórias); `description`, `size` (`sm`, `default`), `disabled` e demais props do `Switch` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-switch-field#v0.3.0 --yes < <(yes n)` | `<FormSwitchField control={form.control} name="isActive" label="Cliente ativo" />` |
| `format-br` | `formatCurrency`, `formatDate`, `formatCpf`, `formatCnpj`, `formatPhone`; `isValidDate`, `isValidCpf`, `isValidCnpj`, `isValidPhone`; `maskCpf`, `maskCnpj`, `maskDocument`, `maskPhone`; `normalizeDocument`, `normalizePhone` | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/format-br#v0.3.0 --yes < <(yes n)` | `formatCpf("11144477735")` |
| `form-example` | `onSubmit`, que recebe os dados validados e sem máscara e devolve uma Promise. Instala `form-text-field`, `form-select-field`, `format-br`, o zod e os resolvers | `npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-example#v0.3.0 --yes < <(yes n)` | `<FormExample onSubmit={saveCustomer} />` |

### Campos

- Dê `defaultValues` a todo campo. No select, `""` mostra o placeholder, e nenhuma opção pode ter `value: ""`.
- No texto, na área de texto e no select, `name` só aceita campo string (ou string opcional). Na moeda, `number`, `null` ou `undefined`. No switch, `boolean` ou `undefined`. Para número que não é dinheiro, use `z.string().trim().min(1, "Informe a idade").transform(Number).pipe(z.number("Idade inválida"))`: sem o `min`, vazio vira 0, e sem o `pipe`, texto vira `NaN`. O `tsc` rejeita `z.coerce.number()`, porque a entrada dele é `unknown`. `z.coerce.number<string>()` compila, mas vazio vira 0.
- Label, descrição, erro, ids e atributos `aria-*` já vêm prontos. Não repita no projeto.
- Altura do select: `className="data-[size=default]:h-10"`. `h-10` sozinho não muda nada, porque o `SelectTrigger` do shadcn define a altura por `data-size`.

### Máscara

```tsx
<FormTextField control={form.control} name="document" label="CPF ou CNPJ" mask={maskDocument} />
```

- `mask` é `(value: string) => string`. O campo não conhece CPF nem telefone: as funções vêm do `format-br` ou do projeto. Função própria recebe valor parcial, só acrescenta pontuação e, aplicada duas vezes, dá o mesmo resultado.
- Valor da API sem máscara aparece formatado, e passar pelo campo com `Tab` não o marca como alterado.
- As funções do `format-br` não vêm com o `form-text-field`: instale os dois.
- A máscara não valida, e o formulário guarda o texto com pontuação depois da edição. Valide e limpe no schema:

  ```ts
  document: z.string().refine((value) => isValidCpf(value) || isValidCnpj(value), "Informe um CPF ou CNPJ válido").transform(normalizeDocument),
  phone: z.string().refine(isValidPhone, "Telefone inválido").transform(normalizePhone),
  ```

- Dígito a mais não é cortado: fica no fim, e o `refine` acusa. Só com o `transform`, ele passa. Cortar faria um dado colado errado parecer certo.
- `maskDocument` usa o formato de CPF até 11 dígitos. Com letra ou mais dígitos, usa o de CNPJ.
- Campo que aceita letras abre o teclado comum no celular. Nele, a máscara aparece quando a composição da palavra termina.
- Com `maskPhone`, `5581987654321` digitado tecla a tecla, sem `+`, vira `(55) 8198-7654321` e o validador recusa. Colado, ou digitado com `+`, o código do país sai.
- Com só a pontuação selecionada, `Backspace` e `Delete` apagam o caractere vizinho.
- `Ctrl+Z` não desfaz.

### Moeda

- O valor é `number` em reais, e vazio é `null`. A digitação entra pela direita: `50` vira R$ 0,50.
- Colar substitui o campo inteiro e lê reais: `1.234` vira R$ 1.234,00. Texto ambíguo (`1,234`) ou negativo é ignorado.
- Schema de campo obrigatório: `z.number().nullable().pipe(z.number("Informe o valor").positive("Informe um valor maior que zero"))`, com `null` em `defaultValues`.
- Em edição, anote o valor inicial com `z.input<typeof schema>`: um ternário pode fazer o `tsc` inferir `number` e recusar o `null`.
- Se a API usa centavos, converta com `Math.round(value * 100)`. Sem o `Math.round`, alguns valores perdem 1 centavo.
- Valor da API com mais de 2 casas aparece arredondado, mas o formulário guarda o original: `0.145` mostra R$ 0,15 e vira 14 centavos. Arredonde ao carregar: `Math.round(value * 100) / 100`.
- Para trocar o primeiro dígito, selecione-o e digite por cima. Apagar antes perde os zeros seguintes: `R$ 1.050,00` sem o `1` é `R$ 50,00`.
- Com só a pontuação ou o `R$` selecionado, `Backspace` e `Delete` apagam o dígito vizinho.
- Não serve para valor negativo: o sinal some na primeira tecla. `Ctrl+Z` não desfaz.

### `format-br`

- Formatar não valida. Validar não formata.
- `format*` espera o dado completo. `mask*` aceita dado parcial, para usar a cada tecla.
- Valor vazio devolve `""`. Texto que não dá para formatar volta sem mudança.
- CNPJ pode ter letras desde 31/07/2026, conforme a [Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico). Guarde como texto e não filtre só dígitos.
- `formatDate` aceita data ISO (`2026-03-10`) ou instante com `Z` ou deslocamento. O fuso padrão é `America/Sao_Paulo`, igual no servidor e no navegador. Instante sem deslocamento é inválido, porque o dia mudaria de máquina para máquina.
- Data pura que a API manda como meia-noite UTC (`1990-05-20T00:00:00.000Z`) pede `formatDate(value, "UTC")`. No fuso padrão, sai o dia anterior: 19/05/1990.
- Telefone com código de outro país (`+51 987 654 321`) é inválido e volta sem mudança. `(55)` é DDD, a não ser antes de outro DDD entre parênteses: `(55) (81) 98765-4321` vale, e `(55) 81 98765-4321` é inválido, porque pode ser um número do DDD 55 com dígito a mais.
- `formatCurrency` recebe reais, não centavos, e usa espaço inquebrável (U+00A0) depois de `R$`.
- Rótulo `CPF` ou `CNPJ` no começo do documento, seguido de espaço ou dois-pontos, é ignorado. Colado sem separador, fica: um CNPJ com letras pode começar por `CPF`.
- A validação confere dígitos e formato. Ela não prova que o documento ou o telefone existe.

### `form-example`

Fluxo: o schema valida e tira a máscara, `onSubmit` recebe o dado limpo e o mapper formata para exibir. Adapte `form-example.schema.ts`, `form-example.constant.ts` e `form-example.mapper.ts` juntos. O código está em `registry/form-example/`.

O formulário fica dentro do `FormProvider` do React Hook Form. Por isso, campo que usa `useFormContext`, como o `FormField` do shadcn, funciona junto. O `Form` do shadcn é esse mesmo provider.

`onSubmit` deve rejeitar quando o envio falha: o formulário mostra um alerta e mantém o que foi digitado. Com TanStack Query, passe `mutateAsync`, não `mutate`. Se você capturar o erro para registrar, lance de novo.

## Cores

Os itens usam só tokens semânticos (`primary`, `border`, `destructive`...) e herdam o tema do projeto. A galeria tem três temas (neutro, frio e quente) e copia as variáveis de `:root` e `.dark`. Troque os valores no arquivo onde o projeto já define esses blocos. Não existe tema instalável: com `--yes`, a CLI trocaria as cores do projeto sem avisar.

## Atualizar

```bash
npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.3.0 --diff src/components/form/form-text-field.tsx
```

- Troque a tag pela nova. `--diff` não grava nada. Sem caminho, ele pode omitir arquivos.
- A linha `// ui-registry: <item> v<versão>` em cada arquivo diz de qual tag ele veio. Todos os itens têm a mesma versão da tag, mesmo quando o código não mudou.

## MCP do shadcn

Para configurar num projeto: `npx shadcn@4.24.1 mcp init --client claude`. Parâmetros da busca:

```json
{ "registries": ["dev-bernardofofg/ui-registry#v0.3.0"], "query": "form" }
```

Não coloque `owner/repo` no campo `registries` do `components.json`: a CLI rejeita. Esse campo só aceita chave `@nome` com URL contendo `{name}`.

## Comportamento conhecido da CLI 4.24.1

- Em projeto com `"rsc": false` (Vite), a CLI pode perguntar se sobrescreve `ui/field.tsx` mesmo sem edição local. A diferença é só a linha `"use client"`. O `yes n |` já resolve.
- No PowerShell, enviar `n` pelo pipe não funciona: a CLI para na segunda pergunta e não instala. Use o Bash.
- A CLI apaga comentário na primeira linha do arquivo. Por isso a linha de versão nunca é a primeira: vem depois de `"use client"`, dos imports ou da primeira declaração.
- Dependência entre itens daqui precisa ser `dev-bernardofofg/ui-registry/<item>#<tag>`. Com o nome solto, `registry validate` passa e a instalação falha.

## Manter este repo

Para criar um item: código em `registry/<item>/`, entrada em `registry.json` (`description` começa com "Usar quando", `categories`, `meta.version` e `meta.requirements`), demo em `src/demos/<item>.demo.tsx`, alias em `paths` do `tsconfig.json` e linha nas tabelas deste README. Sem o alias, o `tsc` e o build falham, e o `npm run check` não avisa. A página do item, o cartão no índice e a busca saem do `registry.json`. Nota de adaptação na instrução copiada é opcional: `ADAPTATION_NOTES`, em `src/features/gallery/gallery.constant.ts`.

Para publicar uma versão nova dos itens:

1. Troque a versão em `package.json`, `registry.json`, na linha `// ui-registry:` dos arquivos e nos comandos deste README. `npm run check` aponta o que faltou.
2. Faça o commit. O próximo passo recusa mudança sem commit, porque a tag não a levaria.
3. Rode `npm run release -- v0.3.0`, com a tag nova. O script não cria nem envia a tag. Ele valida git, versão, demos, `registry validate`, `tsc`, testes, build e a instalação de cada item em projeto `new-york` vazio, com lib ES2020 e ES2023.
4. Crie a tag e envie.
5. Instale `form-example` e `form-currency-field` pela tag, em um projeto vazio, e rode o `tsc`. Antes da tag, o script só consegue testar por JSON local. Se falhar, corrija em uma versão nova: tag publicada não se move.
6. Só então leve o branch `release` para o commit da tag. A Vercel publica a galeria a partir dele.
7. Confira a publicação, como no passo 5 da lista abaixo.

Para publicar só a galeria, sem tag nova:

1. Faça o commit e rode `git status --porcelain`. Ele não pode mostrar nada: a Vercel publica o commit, e as checagens abaixo leem a pasta de trabalho.
2. Rode `git diff --exit-code v0.3.0 HEAD -- registry registry.json`, com a última tag. Com diferença, a galeria mostraria código que a tag não tem: publique uma versão nova.
3. Rode `npm run build` e `npm test`. O `npm run release` não serve aqui: ele recusa tag que já existe.
4. Leve o branch `release` para o commit da galeria e envie. Ele pode ficar à frente da tag.
5. Confira na Vercel que o deploy é de produção, e não preview. Depois, que `/itens/form-example` responde 200 e `/itens/nao-existe` responde 404.

Vercel: `vercel.json` desliga o deploy da `main`. O branch de produção não pode ser definido em arquivo: em Settings > Environments > Production > Branch Tracking, use `release`.

## Ainda não testado

- Atualização de um item cujo código mudou entre duas tags.
- Next.js.
- Teclado do iPhone em aparelho físico, na máscara e na moeda.
- Firefox, Safari e leitor de tela.
