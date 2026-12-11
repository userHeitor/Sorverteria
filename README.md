# Sorveteria · Sistema de Gerenciamento de Produtos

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

## Telas

| Busca + ordenação | Colunas dinâmicas | Edição pré-preenchida |
| --- | --- | --- |
| ![Busca](docs/telas/03-busca-ordenacao.png) | ![Colunas](docs/telas/04-colunas-dinamicas.png) | ![Edição](docs/telas/05-edicao-preenchida.png) |

| Validação | Modal de exclusão | Snackbar de sucesso |
| --- | --- | --- |
| ![Validação](docs/telas/06-validacao.png) | ![Exclusão](docs/telas/07-modal-exclusao.png) | ![Sucesso](docs/telas/08-snackbar-sucesso.png) |
