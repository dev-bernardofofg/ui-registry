# ui-registry

Peça ao agente: "Use o registry dev-bernardofofg/ui-registry#v0.6.1. Leia o README da tag antes de instalar."

Catálogo público de itens shadcn para agentes, em React 19: formulários com React Hook Form, dados brasileiros, TanStack Query, tabelas, rotas e interface. Instale daqui em vez de escrever do zero. Para usar um item, leia até "MCP do shadcn". O resto é para quem mantém o registry.

Galeria: https://ui-registry-ten.vercel.app. O índice tem busca e filtro por categoria. Cada item tem uma página em `/itens/<item>`, por exemplo https://ui-registry-ten.vercel.app/itens/form-text-field, com estados, código, comando, dependências e um botão que copia a instrução para o agente. Para abrir na sua máquina: `npm ci` e `npm run dev`.

## Qual item usar

<!-- itens:inicio (gerado: npm run registry:build) -->

### Campos de formulário

| Item | Usar quando |
|---|---|
| `form-async-combobox-field` | Uma opção buscada na API enquanto a pessoa digita: cliente, produto. |
| `form-checkbox-field` | Uma caixa só: aceite de termos, confirmação, declaração. |
| `form-checkbox-group-field` | Várias opções entre poucas, todas à vista: canais, permissões, dias. |
| `form-combobox-field` | Uma opção em lista longa que já está carregada, com busca. |
| `form-currency-field` | Valor em reais digitado pela pessoa. |
| `form-date-field` | Data sem hora em formulário: vencimento, nascimento, admissão. |
| `form-date-range-field` | Período com início e fim em formulário: férias, vigência, hospedagem. Em filtro de lista, `period-filter`. |
| `form-datetime-field` | Data com hora em formulário: agendamento, prazo, início e fim de evento. |
| `form-file-field` | Anexo, foto ou documento, com arrastar e soltar e prévia de imagem. |
| `form-multi-select-field` | Várias opções em lista longa, com busca e etiquetas. |
| `form-number-field` | Número que não é dinheiro: quantidade, idade, peso, porcentagem. |
| `form-otp-field` | Código de verificação por SMS, e-mail ou aplicativo, e PIN. |
| `form-password-field` | Senha: login, cadastro, senha nova, com botão de mostrar e regras. |
| `form-radio-group-field` | Uma opção entre poucas, todas à vista, em lista ou em cartões. |
| `form-select-field` | Escolha de uma opção em lista fechada e curta. |
| `form-switch-field` | Ligar ou desligar uma configuração. Aceite de termos é `form-checkbox-field`. |
| `form-text-field` | Texto digitado em uma linha. Com `mask` do `format-br`: CPF, CNPJ, CEP e telefone. |
| `form-textarea-field` | Texto longo, com mais de uma linha. |

### Comportamento de formulário

| Item | Usar quando |
|---|---|
| `form-array-field` | A pessoa adiciona e remove linhas de campos: itens, parcelas, contatos. |
| `form-before-unload-guard` | Avisar ao fechar ou recarregar a aba com formulário alterado, no Next.js ou sem roteador. |
| `form-dialog` | Formulário em dialog, para criar ou editar um registro. Já inclui `dialog-state` e `responsive-dialog`. |
| `form-error-summary` | Formulário longo, em que o erro pode ficar fora da tela depois do envio. |
| `form-query-sync` | Editar em tela, fora de dialog, um registro que vem do TanStack Query e atualiza sozinho. |
| `form-server-errors` | Pôr nos campos o erro que a API devolveu ao salvar. Já vem no `form-dialog` e no `form-wizard`. |
| `form-submit-button` | Botão de enviar de qualquer formulário com React Hook Form. |
| `form-unsaved-guard` | Avisar quem sai de um formulário sem salvar, com TanStack Router. Em Next.js, `form-before-unload-guard`. |
| `form-wizard` | Formulário longo dividido em etapas, com um envio no fim. |

### Formulários e fluxos completos

| Item | Usar quando |
|---|---|
| `form-example` | Formulário novo em uma tela, com máscara, validação e envio. Em dialog, `form-dialog`; em etapas, `form-wizard`. |

### Datas, valores e dados brasileiros

| Item | Usar quando |
|---|---|
| `date-br` | Saber o dia certo no Brasil, filtrar a API por dia inteiro ou somar dias e meses. |
| `format-br` | Exibir, validar, mascarar ou limpar moeda, número, data, hora, CPF, CNPJ, CEP e telefone. |
| `money-br` | Somar, dividir em parcelas ou converter dinheiro entre reais e centavos. |
| `pix-key` | Campo ou exibição de chave Pix, com o tipo descoberto pelo texto. |
| `zod-br` | Schema zod com CPF, CNPJ, telefone, CEP ou valor em real. |

### API e TanStack Query

| Item | Usar quando |
|---|---|
| `api-client` | Falar com a API por fetch, ou normalizar erro de API, também o do axios. |
| `crud-resource` | Chaves, consultas e mutations de um cadastro no TanStack Query: listar, ver, criar, editar e apagar. Não traz tela. |
| `download-file` | Botão que baixa PDF, planilha ou CSV de uma rota que exige login. |
| `infinite-list` | Lista que carrega mais ao rolar, com useInfiniteQuery: extrato, feed, histórico. |
| `mutation-toast` | Avisar sucesso e erro de mutation sem repetir toast e invalidateQueries em cada tela. |
| `query-polling` | Esperar um status mudar no servidor: importação, geração de arquivo. Pix é `pix-payment`. |
| `query-provider` | Começar a usar TanStack Query, ou tratar erro de query e mutation num lugar só. |
| `query-state` | Mostrar carregando, erro, vazio e dados de um useQuery sem confundir falha com lista vazia. |
| `session-expired` | Levar para o login quando a API responde 401, uma vez só, e voltar para a página certa. |

### Tabelas

| Item | Usar quando |
|---|---|
| `data-table` | Tabela com a lista inteira no navegador. Se a API devolve uma página por vez, `data-table-server`. |
| `data-table-columns-br` | Tabela com dinheiro, número, data, CPF, CNPJ, telefone ou status. Também gera o CSV da mesma lista. |
| `data-table-export-csv` | Baixar em CSV, para o Excel em português, uma lista que está no navegador. |
| `data-table-row-actions` | Editar, excluir ou outra ação em uma linha da tabela, por menu. |
| `data-table-selection` | Marcar várias linhas da tabela e agir em todas de uma vez. |
| `data-table-server` | Tabela em que a API devolve uma página por vez, com total. Lista inteira, `data-table`. |
| `data-table-toolbar` | Buscar, filtrar por opção e escolher colunas acima de uma tabela. |
| `pagination-bar` | Paginar tabela, lista ou cards quando o total é conhecido. |

### URL, rotas e acesso

| Item | Usar quando |
|---|---|
| `filter-panel` | Três ou mais filtros, ou período, aplicados de uma vez, em painel lateral. Até dois, `data-table-toolbar`. |
| `permission-gate` | Mostrar ou esconder rota, menu e botão conforme o perfil de quem entrou. |
| `pix-payment` | Receber por Pix: mostrar QR code e copia e cola, contar o prazo e confirmar o pagamento. |
| `router-guard` | Fechar rotas do TanStack Router para quem não entrou e voltar à página pedida depois do login. |
| `router-search` | Filtro, busca, ordenação e página na URL com TanStack Router. Em Next.js, `url-state`. |
| `search-input` | Buscar por texto em lista ou cards, com espera na digitação. Em tabela, a `data-table-toolbar` já traz. |
| `url-state` | Filtro, busca e página na URL em Next.js ou sem roteador. Com TanStack Router, `router-search`. |

### Interface e estado

| Item | Usar quando |
|---|---|
| `confirm-dialog` | Pedir confirmação antes de excluir ou de outra ação sem volta. |
| `copy-button` | Copiar código, link, chave Pix ou id, com aviso quando a cópia falha. |
| `countdown` | Mostrar o tempo que falta para um prazo: Pix, código, oferta, sessão. |
| `detail-list` | Tela de detalhe ou resumo com pares de rótulo e valor. |
| `dialog-state` | Abrir dialog sem formulário com o registro escolhido, como um detalhe. Com formulário, `form-dialog`. |
| `error-boundary` | Evitar tela em branco quando um componente ou consulta falha, com tentar de novo. |
| `period-filter` | Filtrar lista, relatório ou painel por período. Em formulário, `form-date-range-field`. |
| `persisted-store` | Guardar no navegador um estado do Zustand usado em várias telas, sem perder a escolha quando o formato muda. |
| `responsive-dialog` | Dialog sem formulário que no celular vira painel embaixo. Com formulário, `form-dialog`. |
| `safe-storage` | Guardar uma preferência no navegador, sem quebrar com dado velho. Com Zustand, `persisted-store`. |
| `stat-card` | Mostrar um número de painel, com carregando, erro, sem dado e tendência. |
| `status-badge` | Mostrar o status de um registro, com texto e tom, a partir do enum da API. |
| `theme-toggle` | Trocar entre tema claro, escuro e do sistema, sem piscar ao carregar. |

<!-- itens:fim -->

Se nada na tabela atende (outra moeda, outro país, editor de texto), veja a regra 8.

## Telas

Vai montar uma destas telas inteira? Abra a receita antes de instalar: ela traz o comando, o código que liga os itens, as armadilhas e o que conferir. O que entra na raiz do projeto é igual em todas e fica em um arquivo à parte, que cada receita cita: faça essa parte uma vez. O código dela passa por `tsc`, build e navegador antes de cada versão. Depois, valem as regras abaixo.

<!-- telas:inicio (gerado: npm run registry:build) -->

| Receita | Usar quando | Itens |
|---|---|---|
| [Listagem com CRUD](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/crud-list.md) | lista paginada pela API, com busca, filtro, ordem, criar, editar e excluir. | `crud-resource`, `data-table-server`, `data-table-toolbar`, `data-table-columns-br`, `data-table-row-actions`, `form-dialog`, `form-text-field`, `form-select-field`, `status-badge` |
| [Painel](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/dashboard.md) | mostrar números de um período, em cartões, com cada bloco vindo da própria consulta. | `period-filter`, `stat-card`, `format-br` |
| [Detalhe](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/detail.md) | ver um registro inteiro, com ações como excluir, conforme a permissão. | `crud-resource`, `query-state`, `detail-list`, `status-badge`, `permission-gate` |
| [Login](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/login.md) | entrar com e-mail e senha, fechar rotas e voltar à página pedida depois de entrar. | `form-text-field`, `form-password-field`, `form-submit-button`, `form-server-errors`, `session-expired`, `router-guard` |
| [Configurações](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/settings.md) | preferências em abas. Uma rota por aba e um formulário por rota. | `form-text-field`, `form-submit-button`, `form-server-errors`, `form-query-sync`, `form-unsaved-guard`, `query-state` |
| [Formulário em etapas](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/wizard.md) | cadastro longo, dividido em etapas, com um envio no fim e aviso ao sair sem salvar. | `form-wizard`, `form-unsaved-guard`, `form-text-field`, `form-number-field` |

<!-- telas:fim -->

Tela com zod 3, TanStack Table 8 ou peças próprias do projeto: pare ou use as dele, conforme as regras 1 e 2.

## Regras

1. Se o projeto já tem componente, hook ou função própria que atende, use a dele e pare: não instale o item daqui. Os componentes de `ui/` do shadcn não contam como próprios.
2. Rode no Bash (no Windows, Git Bash), na raiz do projeto. Antes de instalar, compare os requisitos do item com o `package.json`. Item que usa zod, como todo item de formulário, com zod 3 no projeto, ou tabela com TanStack Table 8: pare e avise, sem atualizar. Instale os itens juntos, no mesmo comando e com a tag fixa. O modelo serve para todos, trocando o nome do item:

   ```bash
   yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.6.1 dev-bernardofofg/ui-registry/form-select-field#v0.6.1 --yes
   ```

   Os campos também precisam de `zod@^4` e `@hookform/resolvers`. Instale só o que faltar, com o gerenciador do projeto (npm, pnpm, Yarn ou Bun).

3. Mantenha o `yes n |`. Ele responde "não" quando a CLI pergunta se sobrescreve um arquivo que já existe. Sem ele e sem terminal interativo, a CLI para na pergunta, não instala o item e ainda sai com código 0. `< <(yes n)` no fim do comando faz o mesmo.
4. Confira se os arquivos existem: a página do item lista cada um. Não confie no código de saída. Confira também a linha `// ui-registry: <item> v<versão>` em cada um: outra versão significa que o projeto já tinha o arquivo e o `yes n |` manteve o antigo (veja a regra 6). Depois rode o `tsc` do projeto.
5. Nunca use `--overwrite`: ele apaga as alterações locais do projeto.
6. Antes de aplicar mudança de uma tag nova, veja a diferença arquivo por arquivo com `--diff <caminho>` e aplique à mão. O passo a passo está em [Atualizar](#atualizar).
7. Antes de usar um item, leia o `docs` dele: props, schema, regras e limites. Ele aparece no fim da instalação, na página do item e neste comando, que aceita vários itens e serve antes de instalar:

   ```bash
   npx shadcn@4.24.1 view dev-bernardofofg/ui-registry/form-text-field#v0.6.1 | node -p 'JSON.parse(require("fs").readFileSync(0)).map((item) => item.docs).join("\n\n")'
   ```

   Sem o `node` no fim, o `view` traz antes o código de todos os arquivos, e a saída longa pode ser cortada.

8. Não edite este registry a partir de outro projeto. O que não existe aqui, escreva no próprio projeto. Campo de formulário: `Controller` + `Field`, conforme https://ui.shadcn.com/docs/forms/react-hook-form.

## Requisitos do projeto

- shadcn com base Radix e `components.json` na raiz. Base UI não serve.
- React 19 e Tailwind v4. Formulário: zod 4 e React Hook Form 7.55 ou superior. Tabela: TanStack Table 9.
- TypeScript com lib ES2020 ou superior. `format-br`, `date-br` e `money-br` só precisam disso e do `components.json`.
- Item que pede outra biblioteca diz isso no `docs`, e a CLI a instala.

Label, descrição, erro, ids e atributos `aria-*` já vêm prontos nos campos: não repita no projeto. Dê `defaultValues` a todo campo. `disabled` no campo só bloqueia a tela, e o valor vai no envio. `useForm({ disabled: true })` é outra coisa: o React Hook Form tira os campos do envio.

O repo é público: não precisa de login no GitHub.

## Versão 0.x

Uma versão nova pode mudar props e comportamento. A tag fixa protege o projeto: nada muda até alguém trocar a tag e aplicar a diferença.

## Cores

Os itens usam só tokens semânticos (`primary`, `border`, `destructive`...) e herdam o tema do projeto. A galeria tem três temas (neutro, frio e quente) e copia as variáveis de `:root` e `.dark`. Troque os valores no arquivo onde o projeto já define esses blocos. Não existe tema instalável: com `--yes`, a CLI trocaria as cores do projeto sem avisar.

## Atualizar

Rodar só o `add` com a tag nova não atualiza: ele põe os arquivos novos, mantém os antigos, e o projeto para de compilar. Atualize todos os itens juntos, com o git sem mudança pendente. Sem git, faça uma cópia da pasta antes:

1. Guarde a lista de itens em um arquivo, porque o passo 3 apaga parte das linhas: `grep -rhoE "// ui-registry: [a-z0-9-]+ v[0-9.]+" src | sort -u > itens.txt`. Se parar no meio, continue com esse arquivo, sem refazer a lista. A linha diz de qual tag cada arquivo veio. Todos os itens têm a versão da tag, mesmo quando o código não mudou.
2. Com a tag **antiga** e todos os itens da lista no mesmo comando, veja o que o projeto alterou. Nada é gravado:

   ```bash
   npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/<item>#<tag> dev-bernardofofg/ui-registry/<item>#<tag> --dry-run --yes
   ```

3. Apague os arquivos que saíram com `skip (identical)` e têm a linha `// ui-registry:`. Não apague os `overwrite`, que o projeto alterou, nem os de `ui/`. No Windows, o `--dry-run` lista os caminhos com `\`: no Bash, troque por `/` antes de apagar.
4. Instale todos com a tag **nova**, pelo comando da regra 2. Os apagados voltam na versão nova. Arquivo que não voltou (`git status`) deixou de existir: não o restaure.
5. Em cada `overwrite` fora de `ui/`, leve para o arquivo só o que mudou entre as tags e mantenha a linha do projeto. `--diff <caminho>` com a tag antiga mostra o que o projeto mudou; com a nova, isso e o que mudou entre as tags. Sem caminho, o `--diff` pode omitir arquivos. Os de `ui/` são do projeto: deixe como estão.
6. O `grep` do passo 1 só pode mostrar a tag nova. A exceção é cópia que o projeto fez de um arquivo daqui. Rode o `tsc` do projeto e apague o `itens.txt`.

**Vindo da v0.6.0:**

- Só a documentação mudou: `docs`, receitas e este README. O código dos itens é o mesmo, e não há o que ajustar no projeto.
- Montou a raiz pela receita, em projeto sem `next-themes`? Veja "Tema do aviso" em `recipes/project-root.md`: o aviso podia sair claro na página escura.

**Vindo da v0.5.0:**

- Nada muda na tela publicada de quem já usa os itens. Em desenvolvimento, o `data-table` e o `data-table-server` passam a lançar erro quando duas colunas têm o mesmo `id`: uma já mostrava o valor da outra. Passe um `id` em cada uma.
- O `data-table` aceita `meta.csv`, e o `format-br` ganhou `formatDocument`, `formatDateTime` e `formatNumber`.
- `data-table-columns-br` é novo e precisa do `data-table` da mesma tag. Só ele por cima do antigo não compila: o `tsc` acusa `DataTableCsvRule` e `csv`. Siga os passos acima com todos os itens.
- Coluna que o projeto formata no `cell` continua valendo. Para gerar o CSV dela com `toCsvColumns`, ponha `meta.csv`.

**Vindo da v0.4.0:**

- `setSearch`, do `router-search`, substitui o registro do histórico quando a mudança não traz `page`. Para o Voltar desfazer um filtro, passe `{ replace: false }`.
- Gravar com o `crud-resource` não espera mais a lista: o dialog fecha quando a API confirma. Abra a edição com `dialog.openLoading(edit.mutateAsync(row.id))`, com `edit` de `useMutation(clients.read())`, e não com a linha da tabela.
- O `search-input` envia o texto também ao sair do campo.
- `useBeforeUnloadGuard` saiu do `form-unsaved-guard`: quem o usa instala o `form-before-unload-guard`.

## MCP do shadcn

Para configurar num projeto: `npx shadcn@4.24.1 mcp init --client claude`. Parâmetros da busca:

```json
{ "registries": ["dev-bernardofofg/ui-registry#v0.6.1"], "query": "cpf", "limit": 5 }
```

- Busque em português, pelo assunto: `cpf`, `moeda`, `tabela`. Sem o `limit`, a resposta traz itens demais.
- A busca compara letras, e não sentido: sem a palavra certa, ela devolve itens que não têm relação. Resultado estranho não quer dizer que o item não existe: leia a tabela acima.
- Sem a tag em `registries`, o MCP devolve o comando `add` sem tag.
- O MCP não mostra o campo `docs` e devolve o comando sem `yes n |` e com a CLI em outra versão. Use o comando da regra 2 e leia o `docs` pela regra 7.
- Não coloque `owner/repo` no campo `registries` do `components.json`: a CLI rejeita. Esse campo só aceita chave `@nome` com URL contendo `{name}`.

## Comportamento conhecido da CLI 4.24.1

- Em projeto com `"rsc": false` (Vite), a CLI pode perguntar se sobrescreve `ui/field.tsx` mesmo sem edição local. A diferença é só a linha `"use client"`. O `yes n |` já resolve.
- No PowerShell, enviar `n` pelo pipe não funciona: a CLI para na segunda pergunta e não instala. Use o Bash.
- A CLI apaga comentário na primeira linha do arquivo. Por isso a linha de versão nunca é a primeira: vem depois de `"use client"`, dos imports ou da primeira declaração.
- Dependência entre itens daqui precisa ser `dev-bernardofofg/ui-registry/<item>#<tag>`. Com o nome solto, `registry validate` passa e a instalação falha. O gerador escreve o endereço a partir de `./<item>`.

## Criar um item

Um item é uma pasta, `registry/<item>/`. Nada fora dela é editado à mão: `registry.json`, `tsconfig.paths.json`, a tabela acima e a linha de versão saem de `npm run registry:build`. Copie `registry/form-number-field/`, que é a referência.

| Arquivo | O que é |
|---|---|
| `item.json` | Nome, descrição, dependências, arquivos e `docs`. O gerador recusa campo faltando ou sobrando, e diz o conserto. |
| `<item>.tsx` ou `.ts`, `.interface.ts`, `.constant.ts`, `.util.ts`, `.mapper.ts` | O que é instalado. Só cria os que usa. |
| `<item>.demo.tsx` e `<item>.demo.<parte>.ts(x)` | Demo da galeria. Exporta `function Demo()`. |
| `<item>.test.ts` | Vitest das funções puras. Obrigatório em `registry:lib` e quando há `.util.ts` ou `.mapper.ts`. |
| `<item>.type-test.ts` | Teste de tipos, com `@ts-expect-error`, em função que ninguém chama. Opcional. Lido pelo `typecheck` e, com as versões mínimas, pelo `install:minimum`. As interfaces dele ficam em `<item>.type-test.interface.ts`. |
| `<item>.e2e.ts` | Roteiro de navegador. Exporta `scenarios`. Obrigatório. |

### `item.json`

- `type`: `registry:component`, `registry:lib`, `registry:hook` ou `registry:block`.
- `description`: de 40 a 160 caracteres, com as palavras que alguém buscaria. `meta.useWhen`: a frase da tabela, até 120.
- `categories`: um id de `CATEGORY_LABELS`, em `src/constants/registry.constant.ts`.
- `files`: só o destino, com `@components/`, `@lib/` ou `@hooks/`. O nome do arquivo no destino é o mesmo da pasta.
- `registryDependencies`: componente do shadcn pelo nome (`"field"`) e item daqui com `./` (`"./format-br"`). Até 3 níveis, sem ciclo.
- `dependencies`: só o nome do pacote. A faixa de versão vem de `ITEM_PACKAGE_RANGES`, em `scripts/registry.constant.ts`. Não declare `react`, `lucide-react` nem pacote que já vem com um componente do shadcn (`cmdk`, `sonner`, `vaul`, `react-day-picker`, `input-otp`): declare o componente.
- `docs`: um parágrafo por posição, com `**Uso:**`, `**Props:**` (ou `**Funções:**`) e `**Regras:**`. Diga o que o item não faz e qual item usar no lugar.
- `liveProps`: opcional. Libera um filho que recebe `form`, `table`, `row` ou `virtualizer`, com o motivo: `{ "BulkActions.table": "lê a seleção com table.Subscribe" }`. Sem isso, o `check` recusa. O roteiro precisa provar que a tela muda.
- `meta.framework`: só em item que depende do TanStack Router: `"tanstack-router"`. O nome do item entra também em `ROUTER_ITEMS`, em `scripts/registry.constant.ts`.
- `meta.setup`: `npm install ...` do que o projeto precisa e a CLI não instala. `meta.notes`: o que o agente precisa saber ao adaptar.

### Código

- `"use client"` na primeira linha de todo arquivo com hook, contexto ou evento. Em `.ts` sem hook, não.
- Importe pelo destino: `@/components/form/<arquivo>`, `@/components/ui/field`, `@/lib/format-br`.
- Escreva para ES2020: sem `replaceAll`, `.at()` nem `Object.hasOwn`.
- O React Compiler está ligado. Render puro, sem `useMemo` e `useCallback` por hábito. `useWatch({ control })` no lugar de `form.watch()`, e filho recebe `control`, nunca `form`.
- Só tokens de cor (`primary`, `muted`, `destructive`, `var(--chart-1)`).
- Interface com prefixo `I`, só em `.interface.ts`. Constante em `.constant.ts`. Comentário só para armadilha real.

### Demo

- Cada estado dentro de `<DemoState title="...">`: vazio, preenchido, erro e desabilitado, no mínimo, quando existem.
- `<DemoValues control={control} />` mostra o valor do formulário, e `<DemoOutput value={...} />`, qualquer outro. Dois na mesma demo pedem `label` diferente.
- API lenta, com erro ou fora de ordem: `fakeRequest` e `createFakeFetch`, de `@/demos/demo-api.util`. A demo não usa rede.
- `useForm` com `errors` pede `shouldFocusError: false`, para a página não abrir rolada.

### Roteiro

- Todo item já passa por 375 e 1280 px, claro e escuro, console sem erro, sem rolagem lateral, sem id repetido e sem rede externa. Em `scenarios` vão os erros prováveis do item: teclado, foco, colar, resposta atrasada. Lista vazia falha.
- Cada cenário roda duas vezes, no build de produção e com o React de desenvolvimento, e a tela que ele deixa passa pelas mesmas checagens. Termine com o menu, o dialog ou o erro ainda aberto.
- `expectEqual` repete a leitura até bater. Leia o valor com `readOutput(demo)` e ache um estado com `findState(demo, "título")`. Não use espera fixa. `timeZone: "Asia/Tokyo"` no cenário troca o fuso do navegador.

### Comandos

```bash
npm run registry:build
npm run check -- <item>
npm run typecheck
npm test -- <item>
npm run e2e -- <item>
npm run install:isolated -- <item>
```

`install:isolated` simula a tag em um projeto vazio. `install:real` usa npm de verdade, e `install:next` roda `next build` e abre cada demo no Chrome com `next start`: HTML diferente entre servidor e navegador falha. Item que só funciona com o TanStack Router declara `"framework": "tanstack-router"` em `meta` e sai em uma lista à parte. Sem a declaração, ele diz servir no Next, e o `check` e a prova falham. `install:minimum` roda o `tsc` com a versão mais antiga de cada faixa aceita: tipo que só existe em versão nova falha. Os quatro aceitam nomes de itens, e sem nome rodam todos.

### Receita de tela

Um arquivo em `recipes/<tela>.md`, que não é instalado, mais `recipes/<tela>.e2e.ts`. Copie `recipes/dashboard.md`, que é a menor. O `npm run registry:build` leva a receita para a seção "Telas" e troca a tag nos endereços dela.

- Todo bloco `ts` ou `tsx` que começa com `// src/...` é gravado no projeto da prova, nesse caminho. Código sem o caminho não é testado: só use em trecho que não é para copiar.
- As partes "TanStack Router" e "Next.js" trazem só o que muda com o roteador, comando incluído. Sem a parte "Next.js", a receita não é provada lá.
- O que toda tela usa na raiz (consulta, API, avisos, roteador) fica em `recipes/project-root.md`, e a receita leva o link. Não repita esses arquivos: duas versões do mesmo arquivo fazem uma receita apagar o que a outra pôs.
- `npm run install:recipes -- <tela>` instala os itens desta pasta em um projeto isolado, roda `tsc` e build e passa os cenários no Chrome, com e sem React Compiler. `<tela>+<outra>` põe as duas no mesmo projeto, nessa ordem. Com `UI_REGISTRY_RECIPES_ROOT` em uma pasta sua, os pacotes ficam entre uma execução e outra.

## Publicar

Para publicar uma versão nova dos itens:

1. Troque a versão em `package.json` e rode `npm install --package-lock-only`, que a leva para o `package-lock.json`: confira que só ela mudou nele. Depois, `npm run registry:build` a leva para `registry.json`, para os arquivos e para os endereços deste README.
2. Faça o commit. O próximo passo recusa mudança sem commit, porque a tag não a levaria.
3. Rode `npm run release -- vX.Y.Z`, com a tag nova. O script não cria nem envia a tag. Ele valida git, versão, demos, `registry validate`, `tsc`, testes, roteiro de navegador e build, e por último a instalação: isolada (lib ES2020 e ES2023), real por categoria, com as versões mínimas, em Next.js e as receitas de tela. Se tipo ou teste falha, para antes das provas demoradas.
4. Crie a tag e envie.
5. Instale `form-example` e `form-currency-field` pela tag, em um projeto vazio, e rode o `tsc`. Antes da tag, o script só consegue testar com uma tag simulada. Se falhar, corrija em uma versão nova: tag publicada não se move.
6. Só então leve o branch `release` para o commit da tag. A Vercel publica a galeria a partir dele.
7. Confira a publicação, como no passo 5 da lista abaixo. Abra, sem login, uma receita da tabela "Telas" pela tag nova.

Para publicar só a galeria, sem tag nova:

1. Faça o commit e rode `git status --porcelain`. Ele não pode mostrar nada: a Vercel publica o commit, e as checagens abaixo leem a pasta de trabalho.
2. Rode `git diff --exit-code vX.Y.Z HEAD -- registry registry.json ':!*.demo.*' ':!*.test.ts' ':!*.e2e.ts'`, com a última tag. Com diferença, a galeria mostraria código que a tag não tem: publique uma versão nova.
3. Rode `npm run build` e `npm test`. O `npm run release` não serve aqui: ele recusa tag que já existe.
4. Leve o branch `release` para o commit da galeria e envie. Ele pode ficar à frente da tag.
5. Confira na Vercel que o deploy é de produção, e não preview. Depois, que `/itens/form-example` responde 200 e `/itens/nao-existe` responde 404.

Vercel: `vercel.json` desliga o deploy da `main`. O branch de produção não pode ser definido em arquivo: em Settings > Environments > Production > Branch Tracking, use `release`.

## Ainda não testado

- Troca de página no Next.js, item por item: o `release` abre cada demo direto pelo endereço. Só as receitas de listagem e login navegam por link e Voltar.
- Teclado do iPhone em aparelho físico, na máscara e na moeda.
- Firefox, Safari e leitor de tela.
