# Teste técnico: AdTags

Repositório com as duas questões do teste técnico.

- `questao-1/`: página de Contas em React, reproduzindo as imagens 1 a 5, ligada a uma API em Node com banco SQLite (listar, criar, editar e excluir contas).
- `questao-2/`: banner flutuante com Google Publisher Tag.

As alterações feitas nos componentes fornecidos, com o motivo de cada uma, estão em [Alterações nos componentes fornecidos](#alterações-nos-componentes-fornecidos).

## Sumário

- [Como rodar](#como-rodar)
- [Questão 1](#questão-1)
  - [Alterações nos componentes fornecidos](#alterações-nos-componentes-fornecidos)
  - [Arquivos criados](#arquivos-criados)
  - [Stack](#stack)
  - [API](#api)
  - [Testes](#testes)
  - [Frontend](#frontend)
  - [Limitações conhecidas](#limitações-conhecidas)
- [Questão 2](#questão-2)
  - [Como testar o banner](#como-testar-o-banner)
  - [Como o script funciona](#como-o-script-funciona)
  - [Decisões](#decisões)
  - [Observações](#observações)

## Como rodar

Requisitos: Node.js em versão LTS (22.12+, 24 ou 26).

```bash
git clone https://github.com/VictorFujiyama/teste-tecnico.git
cd teste-tecnico
npm install
npm run dev
```

O `npm run dev` na raiz sobe a API e o front juntos (com `concurrently`), cada um com seu rótulo no terminal (`api` e `web`).

- Página: http://localhost:5173/contas
- API: http://127.0.0.1:3333/api/accounts

Se a 5173 estiver ocupada, o Vite sobe na próxima porta livre e mostra o endereço no terminal. Se a porta da API estiver ocupada, o erro aparece com o rótulo `api` e o front fica no ar sem dados. A porta da API vem da variável `PORT` (padrão 3333), e o proxy do Vite lê a mesma variável:

| Shell | Comando |
|---|---|
| bash / zsh (Linux, macOS, Git Bash) | `PORT=4000 npm run dev` |
| PowerShell | `$env:PORT=4000; npm run dev` |
| cmd | `set PORT=4000&& npm run dev` |

Outros comandos, na raiz:

| Comando | O que faz |
|---|---|
| `npm test` | Testes da API (Vitest + supertest, banco em memória). |
| `npm run build` | Checagem de tipos e build de produção do front. |
| `npm run lint` | Oxlint no front. Sem erros; os avisos são de componentes fornecidos que a página não usa. |
| `npm run typecheck -w backend` | Checagem de tipos da API. |

O repositório é um monorepo com npm workspaces (`questao-1/frontend` e `questao-1/backend`), com um só `package-lock.json` na raiz. O `.npmrc` tem `engine-strict=true` (com Node fora da faixa, o install para com mensagem clara) e `ignore-scripts=true` (nenhuma dependência executa código durante o `npm install`; o projeto não precisa disso, porque o `better-sqlite3` já vem com o SQLite compilado e o `esbuild` e o `@parcel/watcher` do Sass pegam o binário de um pacote opcional para cada sistema). O `overrides` no `package.json` da raiz mantém o `npm audit` zerado.

### Banco de dados

O banco é o arquivo `questao-1/backend/data/app.db`, criado na primeira vez que a API sobe, com as migrations aplicadas e as quatro contas da imagem 1. As contas iniciais só entram quando o arquivo é novo: apagar todas e reiniciar não as traz de volta.

Para zerar: pare a API e apague a pasta `questao-1/backend/data/`.

## Questão 1

A página de Contas reproduz as imagens 1 a 5: listagem de cards, menu do card, modal de criação, modal de exclusão e modal de edição. Os dados vêm da API e ficam gravados no SQLite. Foram usados os componentes de `components/` (Header, Footer, Button, CardAccount, CreateAccountModal, ModalDelete, Icons) e as imagens de `public/`. Nenhum componente novo foi criado; as alterações nos fornecidos estão logo a seguir, com o motivo de cada uma.

### Alterações nos componentes fornecidos

11 arquivos alterados em 7 componentes; nenhum componente novo. Resumo (detalhes logo abaixo):

| Componente | O que mudou | Por quê |
|---|---|---|
| Button | Tipos do TypeScript e do React 19 | Não compilava |
| CardAccount | Import direto do `Icons`; largura fluida; nome e descrição longos; menu ⋮; espaço antes da seta | Build, grade responsiva, ⋮ saindo do card, menu atrás do link e fidelidade às imagens 1 e 2 |
| CreateAccountModal | Fecha só no sucesso (no erro, fica aberto e a mensagem da API aparece em toast); botão desabilitado durante o envio; textos; cor do placeholder; fundo `fixed` | Erros da API escondidos, requisição repetida e fidelidade às imagens 3 e 5 |
| Footer | Ano atual no lugar do ano fixo | O ano fixo (2027) estava errado |
| Header | Itens do menu; `NavLink`; ícone de sair; espaçamentos | Fidelidade à imagem 1 |
| Icons | Ícone de sair (`IcLogout`), SVG copiado do `LogoutRounded` do Material UI (licença MIT) | O Header usava esse ícone do MUI, que não veio no projeto |
| ModalDelete | Nome da conta em negrito; alinhamento do X | Fidelidade à imagem 4 |

Os arquivos dos componentes mantêm o fim de linha original (CRLF, via `.gitattributes`), para o diff mostrar só as mudanças reais:

```bash
git diff provided-material -- questao-1/frontend/src/components
```

A tag `provided-material` (commit `73614a8`) aponta para o commit que só moveu o material original para `questao-1/frontend`. Se a tag não estiver disponível, use `git diff 73614a8 -- questao-1/frontend/src/components`. A lista abaixo descreve o mesmo diff para quem não tem o histórico do git (por exemplo, quem baixou o ZIP).

#### Button (`button.tsx`)

- `import { type ButtonHTMLAttributes }`: a opção `verbatimModuleSyntax` do TypeScript exige `import type` para tipos.
- `JSX.Element` trocado por `React.JSX.Element`: o namespace global `JSX` não existe mais nos tipos do React 19.

#### CardAccount

`CardAccount.tsx`

- `import { Icons } from '../'` trocado por import direto de `../Icons/Icons`. O `components/index.ts` importa todos os componentes, inclusive os que dependem de arquivos que não vieram no material, e quebrava o build.

`styles.module.scss`

- `width: 371px` trocado por `width: 100%`: o card ocupa a coluna da grade da página, que decide quantos cabem por linha. Com a largura fixa, em 768px aparecia um card só com metade da tela vazia, e em 1366px com barra de rolagem a grade caía para 2 colunas.
- `min-width: 0` no bloco de ícone e texto, reticências no nome e `overflow-wrap: anywhere` na descrição. Um nome sem espaços e de letras largas, dentro do limite de 20 caracteres, empurrava o ⋮ para fora do card, e a conta ficava sem Editar e Excluir.
- Círculo cinza atrás do ⋮ quando o menu está aberto (`&:has(.dropdownContent) > svg`), como na imagem 2.
- `z-index: 1` no menu. O link "Acessar" tem `filter` no hover, o que o desenha numa camada acima do menu: o "Acessar" aparecia por cima do menu e o clique no lado esquerdo de "Excluir" abria o link.
- `display: flex` no `.dropdown`, `align-items: stretch` no menu e `justify-content: flex-start` nos itens: o menu abria um pouco abaixo do ⋮, a linha entre Editar e Excluir não ia de borda a borda e os itens estavam centralizados. Na imagem 2 o menu fica colado, a linha atravessa o menu e os itens ficam à esquerda.
- `gap: 6px` no link "Acessar": a seta ficava colada no texto; na imagem 1 há um espaço.

O link "Acessar" (`/contas/${name}/${id}`) não codifica o nome na URL. Não foi alterado porque essa rota não existe neste teste (tudo cai no redirecionamento para `/contas`); se a tela existir, o nome precisa de `encodeURIComponent`.

#### CreateAccountModal

`CreateAccountModal.tsx`

- Imports diretos de `Icons` e `Button` em vez de `"../"`, pelo mesmo motivo do CardAccount.
- `import type { UseMutationResult }`, pela opção `verbatimModuleSyntax`.
- Removida a chamada `closeModal()` do `onSubmit`. O modal fechava logo depois do `mutate`, antes da resposta da API: com um nome repetido (409) ele fechava e a conta simplesmente não aparecia, sem aviso. Agora quem fecha é o `onSuccess` da mutation, na página. Num erro, o modal continua aberto com o que foi digitado, e a mensagem da API (por exemplo, "Já existe uma conta com esse nome.") aparece num toast. Toast e não uma mensagem dentro do modal porque é o padrão dos próprios componentes fornecidos (`FormRepository`, `CreateScriptTag` e `AsyncBannerModal` chamam `callToastify`), as imagens não mostram estado de erro no modal e assim a alteração no componente se resume a remover uma linha.
- `disabled` no botão de enviar enquanto a requisição está pendente. Com a rede lenta, um segundo clique mandava outra requisição e apareciam "Conta criada com sucesso!" e "Já existe uma conta com esse nome." juntos. O `Button` já tinha estilo para `:disabled`.
- Textos iguais às imagens 3 e 5: "Nome da Conta" para "Nome da conta", "Criar Conta" para "Criar conta", "Salvar Alterações" para "Salvar alterações" e os placeholders "Ex.: AdOps" e "Ex.: Conta que gerencia tais classes de repositórios.".

`styles.module.scss`

- `&:placeholder` corrigido para `&::placeholder`. Com um dois-pontos o seletor é inválido, o navegador ignora o bloco e o placeholder saía no cinza padrão, e não na cor `--grey-300` que o próprio SCSS pedia (e que a imagem 3 mostra).
- `position: absolute` trocado por `fixed` no fundo escuro. Com `absolute` ele cobria só a primeira tela: com a janela baixa e a página rolada, parte da página ficava sem o fundo. O `ModalDelete` fornecido já usa `fixed`.

#### Footer (`Footer.tsx`)

- O ano fixo "© 1996-2027" passou a ser o ano atual (`const currentYear = new Date().getFullYear()`, fora do componente para o render continuar puro). O ano fixo não batia com a imagem 1 (1996-2024) e fica desatualizado; com o ano atual, o texto não precisa de manutenção.

#### Header

`Header.tsx`

- Descomentados os itens "Contas", "Templates" e "Sair", que a imagem 1 mostra e já estavam escritos no componente.
- `Link` trocado por `NavLink` no menu: o `NavLink` coloca sozinho a classe `active` no link da página atual, e a imagem 1 mostra "Contas" sublinhado.
- Ícone do "Sair": o trecho comentado usava `LogoutRounded` do `@mui/icons-material`, que não está no projeto, e não há ícone de sair em `public/` nem no `Icons.tsx`. Em vez de instalar o MUI por um ícone, o SVG desse mesmo ícone (licença MIT) foi adicionado ao `Icons.tsx` como `IcLogout`, e a linha comentada do import foi trocada pelo import do `Icons`.

`styles.module.scss`

- `max-height` do logo de 28px para 30px: na imagem 1 o logo aparece no tamanho natural do PNG (155x30).
- `width: 107px` do item trocado por `padding: 0 32px` no link, com o link na altura do header. Na imagem, o sublinhado tem a largura do texto mais 32px de cada lado, o que uma largura fixa não reproduz.
- Sublinhado do item ativo com `::after` em `--blue-400`, aplicado por `:global(.active)`, porque o CSS Modules renomeia as classes e o `NavLink` usa o nome `active` puro.

#### Icons (`Icons.tsx`)

- Adicionado o `IcLogout` (ver Header). Os dois `path` do SVG foram copiados sem alteração do arquivo `LogoutRounded.js` do pacote `@mui/icons-material` (licença MIT), o mesmo ícone que o trecho comentado do Header usava; é o ícone "logout", estilo Rounded, dos Material Icons do Google. A cor `#86AAF3` (`--blue-300`) fica no próprio SVG, como nos outros ícones do arquivo. Foi necessário também pôr a vírgula depois do último ícone existente.

#### ModalDelete

`ModalDelete.tsx`

- A frase padrão virou JSX, com o nome da conta em `<strong>` e entre aspas curvas, como na imagem 4. Como era uma template string, não dava para deixar só o nome em negrito. A prop `question` continua funcionando igual.

`styles.module.scss`

- `display: flex` no `<span>` do X. Como elemento de texto, o span reservava espaço embaixo do ícone e deixava o X um pouco acima do centro do título; na imagem 4 os dois ficam alinhados.

O título "Excluir conta permanentemente" entra pela prop `headerName`, que o componente já aceitava.

#### Componentes que não compilam

Nove componentes que a página não usa (AsyncBannerModal, CardProject, ChangeHistory, ConfigRepository, CreateScriptTag, FilterData, FormRepository, Tabs, listTags) e o `components/index.ts` dependem de arquivos e tipos que não vieram no material (`hooks/useGlobal`, `services/repository` e outros). Eles não foram alterados: estão no `exclude` do `tsconfig.app.json`, com comentário, para a checagem de tipos não falhar. Fazê-los compilar exigiria inventar código. Os demais arquivos de `src`, inclusive componentes não usados que compilam, continuam sendo checados.

### Arquivos criados

Nenhum componente novo. Arquivos que não são componentes:

- `src/utils/toastify.ts`: `callToastify({ message, status })`, com a assinatura que três componentes fornecidos usam (`FormRepository`, `CreateScriptTag`, `AsyncBannerModal`). O arquivo é importado por eles e não veio no material.
- `src/services/account.ts`: chamadas à API. O nome segue o que o `AsyncBannerModal` fornecido importa (`getAccounts` de `../../services/account`).
- `src/types/global.d.ts`: `IFormProps` e `ICardAccountProps`, tipos que os componentes usam sem importar (eram globais no projeto original) e que não vieram.
- `src/styles/global.scss`: variáveis de cor e raio usadas pelos componentes, reset e fonte.
- `src/pages/Accounts/`: a página de Contas e seu SCSS (barra de título e grade de cards; nenhum componente fornecido faz isso).
- `src/main.tsx` e `src/App.tsx` (do template do Vite, reescritos): providers, toasts e rotas.
- `questao-1/backend/`: a API inteira.

### Stack

- React 19, Vite e TypeScript: o material foi feito em Vite (tem o `vite.svg` e importa imagens por caminho absoluto) e os componentes já são `.tsx`.
- React Router, React Query, react-hook-form e react-toastify: vieram dos imports dos componentes fornecidos (`Link` no Header, `UseMutationResult` e `useForm` no CreateAccountModal, `callToastify` de `utils/toastify` em três componentes; esse arquivo não veio no material e a biblioteca foi inferida pelo nome).
- Sass: os estilos fornecidos são `.module.scss`.
- API: Express 5 com TypeScript (rodando com `tsx`), SQLite com `better-sqlite3` (instala sem compilar nada) e Drizzle ORM com migrations versionadas em `questao-1/backend/drizzle/`. Trocar o SQLite por Postgres ou MySQL muda só o dialeto e o driver.
- Testes: Vitest e supertest.

### API

O código fica em `questao-1/backend/src`, em três camadas: `routes` recebe a requisição e responde, `service` valida e aplica as regras, `repository` é o único lugar que fala com o banco. O `app.ts` monta o Express sem abrir porta, separado do `server.ts`, para os testes usarem um banco em memória.

| Método e rota | Sucesso | Erros |
|---|---|---|
| `GET /api/accounts` | 200, lista em ordem de criação | |
| `POST /api/accounts` | 201, conta criada | 400, 409 |
| `PUT /api/accounts/:id` | 200, conta atualizada | 400, 404, 409 |
| `DELETE /api/accounts/:id` | 204, sem corpo | 404 |
| `GET /api/health` | 200, `{ "status": "ok" }` | |

Corpo de criação e edição: `{ "name": "AdOps", "description": "Descrição da conta." }`. A descrição é sempre texto, vazio quando não informada.

Todo erro responde no formato `{ "message": "..." }`, com a mensagem em português:

- 400: dado inválido (mensagem específica) ou JSON malformado ("Requisição inválida.").
- 404: conta não encontrada ou rota inexistente. O `id` só é aceito como inteiro positivo; `abc`, `0` ou `1.5` respondem 404.
- 409: "Já existe uma conta com esse nome."
- 413: corpo maior que o limite padrão do `express.json()` (100 kB).
- 500: "Erro interno no servidor.", sem detalhe interno na resposta (o erro vai só para o console).

Regras de validação:

- Nome obrigatório, sem espaços nas pontas, com até 20 caracteres. É o que cabe numa linha do card, que tem altura fixa; nomes de letras largas (como 20 "W") aparecem com reticências.
- Descrição opcional, sem espaços nas pontas, com até 40 caracteres (o limite que o modal indica).
- Nome e descrição precisam ser texto.
- Nome único sem diferenciar maiúsculas: "AdOps" e "adops" são a mesma conta. Há um índice único `name COLLATE NOCASE` na tabela, e o serviço confere antes de gravar para responder 409 com mensagem clara. Na edição, a conta pode manter o próprio nome ou só mudar a caixa dele.

A API escuta só em `127.0.0.1`. Não há CORS, porque o front chama a API pela mesma origem, via proxy do Vite.

### Testes

```bash
npm test
```

São 15 testes em `questao-1/backend/src/accounts/accounts.test.ts`. Cada um cria a aplicação com um banco novo em memória, sem tocar no `data/app.db` e sem depender dos outros. Cobrem listagem, criação (com remoção de espaços), nome obrigatório, limites de tamanho (nome com 20 passa e com 21 não; descrição com 41 não), campo que não é texto, nome repetido com outra caixa (409), JSON malformado (400), edição, troca só da caixa do próprio nome, nome de outra conta (409), id inexistente ou inválido (404), exclusão (204) e exclusão de conta inexistente (404), rota inexistente em JSON e ausência do header `X-Powered-By`.

Os testes automatizados cobrem a API. O front foi verificado no navegador, comparando com as imagens de referência.

### Frontend

- `src/services/account.ts` chama `/api/accounts` com `fetch`; em desenvolvimento o Vite repassa `/api` para a API (proxy em `vite.config.ts`). Cada requisição tem timeout de 10 s, e toda falha vira um `Error` com mensagem pronta para a tela: a `message` da API, "O servidor demorou para responder. Tente novamente." no timeout, ou "Não foi possível conectar ao servidor." com a API fora do ar (inclui os status 502 a 504, porque com a API parada quem responde é o proxy do Vite).
- Os erros aparecem num lugar só: no `main.tsx`, o `QueryCache` e o `MutationCache` do React Query chamam `callToastify` com essa mensagem. Com a API fora do ar, o React Query tenta buscar a lista mais 3 vezes antes do toast, o que leva alguns segundos.
- Nas operações que dão certo, a página mostra "Conta criada/editada/excluída com sucesso!" e fecha o modal no `onSuccess` da mutation, como o `FormRepository` fornecido faz. Nenhuma imagem mostra toast, então o visual é o padrão da biblioteca, com a fonte e o vermelho do projeto.
- As mutations ficam na página (`src/pages/Accounts/Accounts.tsx`), porque o `CreateAccountModal` as recebe por prop. Depois de qualquer mutation, com sucesso ou erro, a lista é buscada de novo: um 404 ou 409 pode significar que a tela está desatualizada (por exemplo, conta excluída em outra aba).
- O botão de enviar fica desabilitado enquanto a requisição está pendente, e a exclusão ignora cliques enquanto a anterior não termina. Isso evita a requisição repetida num clique duplo comum. Dois cliques com poucos milissegundos de intervalo ainda podem passar, porque o `handleSubmit` do formulário é assíncrono.
- Um único estado de modal (criar, editar ou excluir, com a conta escolhida), então só um modal abre por vez. O menu ⋮ fecha ao clicar fora do card, como o `FilterData` fornecido faz com o dele.
- As variáveis de cor usadas pelos componentes não vieram no material. Estão em `src/styles/global.scss`, com valores tirados do próprio material ou medidos nas imagens. O material não define fonte; comparando a página com a imagem 1, Arial/Helvetica é a que bate com as larguras dos textos.
- A grade de cards é fluida: 3 colunas em telas de 1280 a 1440px, 4 em 1920px e menos em telas menores.

### Limitações conhecidas

- O layout foi preparado para desktop e tablet, a partir de 768px. Celular não foi tratado: as imagens são só de desktop, e adaptar o header (os links não cabem) e os modais (largura fixa) exigiria alterar mais componentes fornecidos. Em 375px há rolagem lateral e os modais saem da tela.
- Card sem descrição: a divisória fica um pouco mais alta que nos outros cards da linha. É o comportamento do componente; as imagens só mostram contas com descrição.
- Nome único com acentos: o `COLLATE NOCASE` do SQLite só ignora a caixa de letras sem acento. "AdOps" e "adops" são o mesmo nome, mas "Ágil" e "ágil" contam como diferentes. A correção seria uma coluna com o nome normalizado (`toLocaleLowerCase('pt-BR')`) e o índice único nela.
- Home, Templates e o link "Acessar" dos cards levam a telas fora do escopo do teste e redirecionam para `/contas`. O "Sair" não faz nada (não há login).
- O modal não valida nada antes de enviar: nome vazio ou com mais de 20 caracteres só é recusado pela API, com a mensagem em toast e o modal aberto.
- Enter num campo do modal não envia o formulário: o botão de enviar fica fora do `<form>` no componente fornecido, e um formulário com dois campos e sem botão de envio dentro dele não é enviado pelo Enter.
- Não há tela de carregamento nem de lista vazia (não aparecem nas imagens).

## Questão 2

Todo o código está em [`questao-2/banner.js`](questao-2/banner.js). O `questao-2/index.html` é só uma página vazia que inclui o script, para testar.

### Como testar o banner

Abra o `questao-2/index.html` no navegador. Duplo clique funciona (testado no Chrome), não precisa de servidor. O banner aparece fixo embaixo da página.

Para usar em outra página, cole o conteúdo do `banner.js` dentro de uma tag `<script>`, no `<head>` ou no `<body>`:

```html
<script>
  /* conteúdo do banner.js */
</script>
```

Também funciona incluir o arquivo pelo `src`, com o caminho relativo à página. O `index.html` faz assim porque está na mesma pasta:

```html
<script src="banner.js"></script>
```

No DevTools:

- Refresh: na aba Network (Rede, com o Chrome em português), filtre por `gampad/ads`. Tem uma requisição na carga e outra a cada 30 segundos.
- Mobile: clique no ícone de celular e tablet, no canto superior esquerdo do DevTools, escolha uma tela menor que 768px e recarregue a página. O banner vira 300x250 no canto inferior direito.
- Redimensionar sem recarregar: o banner continua no formato atual e muda de tamanho e de posição no próximo refresh (até 30 segundos). Isso é intencional, veja [Decisões](#decisões).

Alguns pedidos de medição do criativo aparecem com erro ou cancelados nessa aba. São do anúncio e do Google, não do script.

Com bloqueador de anúncio o `gpt.js` não carrega e o banner não aparece. Desative o bloqueador ou use uma janela anônima sem extensões.

### Como o script funciona

É uma IIFE, então a única global que ele usa é o `googletag`. Ao rodar, o script:

1. Espera o `<body>` existir, caso esteja no `<head>`.
2. Injeta um `<style>` com as duas posições do banner (desktop e mobile).
3. Cria o `<div>` do anúncio no fim do `<body>`, já com a posição da largura atual da tela.
4. Cria a fila `googletag.cmd` e injeta o `gpt.js`, se a página ainda não tiver esse script.
5. Quando a GPT carrega, define o slot `/8804/teste/qa1` com o sizeMapping, chama `display` e agenda o `refresh([slot])` a cada 30 segundos. A cada anúncio renderizado, ajusta a posição ao tamanho que chegou.

Posicionamento:

| Tela | Tamanho | Posição |
| --- | --- | --- |
| A partir de 768px | 728x90 | `position: fixed`, `bottom: 0`, centralizado |
| Menor que 768px | 300x250 | `position: fixed`, `right: 20px`, `bottom: 20px` |

### Decisões

- Breakpoint de 768px: é o do exemplo de sizeMapping no PDF. A posição inicial do contêiner usa o mesmo valor, com `matchMedia`.
- Desktop centralizado: o texto do PDF só pede `bottom: 0`, mas a figura mostra o banner no meio da tela. Centralizei com `left: 0; right: 0; margin: 0 auto`.
- O `<div>` tem a largura e a altura do anúncio de cada formato, como a documentação da GPT recomenda. Sem tamanho no CSS, num slot com vários tamanhos a GPT usa a menor altura e a maior largura declaradas, o que aqui daria 728x90 também no mobile.
- O refresh usa só `googletag.pubads().refresh([slot])`, com o slot do banner. Não tem `clear()`, `location.reload` nem recriação do slot.
- O PDF mostra o `refresh` dentro de um novo `googletag.cmd.push`. Aqui o `setInterval` é criado dentro da função que já roda pela fila, com a GPT carregada, então o `push` extra não é necessário.
- Ao redimensionar a janela (ou girar o celular), o banner só muda de posição no próximo refresh, junto com o anúncio novo. O anúncio que já está na tela não muda de tamanho sozinho; se a posição trocasse na hora, um 300x250 ficaria cortado embaixo ou um 728x90 ficaria no canto passando da borda até o refresh. Por isso a posição não vem de media query: o script escuta o `slotRenderEnded` da GPT e ajusta a posição ao tamanho do anúncio que chegou. Com isso, o anúncio nunca é trocado antes dos 30 segundos, o intervalo mínimo de refresh recomendado pela documentação da GPT. Trocar a cada redimensionamento geraria impressões que ficam pouco tempo na tela, o que distorce os números de impressão e de visibilidade que o anunciante acompanha.
- Como o script pode ser colado em qualquer página, o `<div>` zera `margin`, `padding` e `border`, para regras da página (como `div { margin: ... }`) não tirarem o banner do lugar.
- O `<div>` usa `pointer-events: none` e só o iframe do anúncio recebe clique. Sem anúncio (resposta vazia ou bloqueador), a área transparente não atrapalha cliques na página.
- Se o script for incluído duas vezes, a segunda execução para ao encontrar o `<div>`. O `gpt.js` não é injetado se a página já tiver um script com `/tag/js/gpt.js`.
- Carregamento dinâmico da GPT: a documentação do Google recomenda carregar o `gpt.js` com uma tag estática no `<head>`, mas o PDF pede tudo no `.js` único, então o script injeta a tag.

### Observações

- Ao passar de desktop para mobile, até o próximo refresh, o 728x90 continua embaixo e passa da largura de uma tela estreita. O criativo tem largura fixa, então não tem posição em que ele caiba.
- A documentação recomenda dar refresh só em anúncio visível. Como o banner é fixo, ele fica sempre na tela enquanto a aba está aberta.
- O script não pausa o refresh com a aba em segundo plano, porque o PDF pede o intervalo fixo. Uma melhoria seria pular o refresh enquanto `document.visibilityState` for `hidden`.
- Em produção, inventário com refresh por tempo precisa ser declarado no Ad Manager, e 30 segundos é o mínimo permitido pela política ([Declare inventory that refreshes](https://support.google.com/admanager/answer/6286179)). Isso se configura no painel do Ad Manager.
