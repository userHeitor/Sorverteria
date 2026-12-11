# 🍦 Sorveteria · Sistema de Gerenciamento de Produtos

Trabalho final da Unidade 3: painel administrativo para o cardápio de uma sorveteria, feito com
**Angular 22 + Angular Material** no front-end e **json-server** como API REST.

![Dashboard](docs/telas/01-dashboard.png)

## Como executar

Pré-requisito: Node.js 20 ou mais recente.

```bash
npm install
npm run dev        # sobe a API (porta 3000) e o Angular (porta 4200) juntos
```

Abra **http://localhost:4200**. Se preferir, use dois terminais: `npm run api` e `npm start`.

| Script             | O que faz                                                        |
| ------------------ | ---------------------------------------------------------------- |
| `npm run api`      | json-server em http://localhost:3000 usando o `db.json`          |
| `npm start`        | servidor de desenvolvimento do Angular (`ng serve`)              |
| `npm run dev`      | os dois acima ao mesmo tempo (pacote `concurrently`)             |
| `npm run reset-db` | restaura os 36 produtos originais (copia `db.seed.json` → `db.json`) |
| `npm run build`    | gera a versão de produção em `dist/`                             |

## Requisitos do trabalho → onde estão no código

| Requisito                                              | Implementação                                                                                       |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Busca e filtros (nome, categoria, preço) via **query params** | `lista-produtos.ts` lê tudo da URL (`?busca=&categoria=&precoMin=&precoMax=&ordenarPor=&ordem=&pagina=&itens=`) |
| Listagem paginada                                      | `MatPaginator` + `_page`/`_limit` no `produtos.service.ts`; total vem do header `X-Total-Count`     |
| Tabela com paginação, ordenação e **colunas dinâmicas** | `MatTable` + `MatSort` (ordenação no servidor) + menu "Colunas" (`@for` gerando os `matColumnDef`)  |
| Formulário responsivo com validação (nome, descrição, preço, categoria) | `form-produto.ts`: Reactive Forms, `Validators` + validador customizado `semApenasEspacos` |
| Edição com preenchimento automático                     | rota `produtos/:id/editar` → `buscarPorId()` → `form.patchValue(produto)`                           |
| Modal de confirmação de exclusão                        | `shared/confirm-dialog` (`MatDialog`), aberto por `excluir()` na listagem                          |
| Mensagens de sucesso e erro                             | `core/notificacao.service.ts` (`MatSnackBar` verde/vermelho, mensagens por status HTTP)            |
| MatButton / MatIcon / MatFormField / MatInput           | usados em todas as telas                                                                           |
| Back-end json-server com `products`                     | `db.json` (id, name, description, price, category) — GET paginado, POST, PUT e DELETE               |

**Extras:** dashboard com indicadores calculados por `computed` signals, busca global na barra
superior, guard `CanDeactivate` que avisa sobre alterações não salvas, layout responsivo (menu vira
gaveta no celular), lazy loading das rotas, pipe customizado `slug`, paginação em português (pt-BR,
R$) e fontes locais (funciona sem internet).

## API (json-server)

| Método | Endpoint          | Uso no app                                        |
| ------ | ----------------- | ------------------------------------------------- |
| GET    | `/products`       | listagem paginada, com filtros e ordenação        |
| GET    | `/products/:id`   | carregar o produto no formulário de edição        |
| POST   | `/products`       | cadastrar                                         |
| PUT    | `/products/:id`   | atualizar                                         |
| DELETE | `/products/:id`   | excluir                                           |

Parâmetros usados no GET: `_page`, `_limit`, `name_like` (busca por nome), `category`,
`price_gte`, `price_lte`, `_sort` e `_order`. Exemplo:
`/products?_page=1&_limit=10&name_like=chocolate&_sort=price&_order=desc`.

## Estrutura

```
src/app/
├── app.ts / app.html / app.scss    layout: menu lateral, barra superior com busca, <router-outlet>
├── app.config.ts                   HttpClient, rotas, locale pt-BR e moeda BRL
├── app.routes.ts                   rotas principais (lazy loading)
├── core/
│   ├── notificacao.service.ts      snackbars de sucesso e erro
│   └── paginator-intl-pt-br.ts     textos do paginador em português
├── shared/
│   ├── confirm-dialog/             modal genérico de confirmação (MatDialog)
│   ├── slug.pipe.ts                pipe customizado ("Taça e Sundae" → "taca-e-sundae")
│   └── validadores.ts              validador customizado semApenasEspacos
├── dashboard/                      indicadores do cardápio (computed signals)
└── produtos/
    ├── produtos.routes.ts          /produtos, /produtos/novo, /produtos/:id/editar
    ├── model/produto.ts            interfaces Produto, FiltroProdutos, categorias
    ├── service/produtos.service.ts comunicação com a API (HttpClient)
    ├── lista-produtos/             busca, filtros, tabela, paginação, exclusão
    ├── form-produto/               cadastro e edição (Reactive Forms)
    └── guards/                     CanDeactivate de alterações pendentes
```

## Telas

| Busca + ordenação | Colunas dinâmicas | Edição pré-preenchida |
| --- | --- | --- |
| ![Busca](docs/telas/03-busca-ordenacao.png) | ![Colunas](docs/telas/04-colunas-dinamicas.png) | ![Edição](docs/telas/05-edicao-preenchida.png) |

| Validação | Modal de exclusão | Snackbar de sucesso |
| --- | --- | --- |
| ![Validação](docs/telas/06-validacao.png) | ![Exclusão](docs/telas/07-modal-exclusao.png) | ![Sucesso](docs/telas/08-snackbar-sucesso.png) |

## Solução de problemas

- **"A API está fora do ar?"** no app: rode `npm run api` (ou `npm run dev`).
- **Porta 3000 ou 4200 ocupada:** feche o outro processo ou rode `npx ng serve --port 4300`
  (a API precisa continuar na 3000, que é a URL usada pelo service).
- **Erro do Sass no Windows** (`Failed to canonicalize path ... OS error 122` ou
  `Tried writing to closed dispatcher`): o caminho da pasta do projeto é longo demais. Coloque o
  projeto em uma pasta curta (ex.: `C:\projetos\sorveteria`) ou rode com o Sass em JavaScript:
  `$env:NG_BUILD_SASS_EMBEDDED="0"; npm start` (PowerShell).
- **Dados bagunçados depois dos testes:** `npm run reset-db` (com a API parada).
