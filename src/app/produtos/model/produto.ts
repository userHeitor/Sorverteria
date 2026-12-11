/**
 * Produto exatamente como ele é salvo no json-server (arquivo db.json).
 * Os nomes dos campos seguem o contrato da API definido no enunciado.
 */
export interface Produto {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
}

/** Corpo enviado no POST e no PUT: o id é gerado/mantido pelo json-server. */
export type ProdutoPayload = Omit<Produto, 'id'>;

/** Categorias do cardápio da sorveteria (usadas no formulário e no filtro da listagem). */
export const CATEGORIAS = [
  'Açaí',
  'Milkshake',
  'Picolé',
  'Pote para Viagem',
  'Sorvete de Massa',
  'Taça e Sundae',
] as const;

/** Campos pelos quais a tabela pode ser ordenada (parâmetro _sort do json-server). */
export const CAMPOS_ORDENAVEIS = ['id', 'name', 'category', 'price'] as const;
export type CampoOrdenavel = (typeof CAMPOS_ORDENAVEIS)[number];

/** Critérios de busca, ordenação e paginação da listagem (lidos dos query params da URL). */
export interface FiltroProdutos {
  busca: string;
  categoria: string;
  precoMin: number | null;
  precoMax: number | null;
  /** Página atual, começando em 1 (igual ao _page do json-server). */
  pagina: number;
  itensPorPagina: number;
  ordenarPor: CampoOrdenavel | '';
  ordem: 'asc' | 'desc';
}

/** Uma página de resultados + o total de registros (header X-Total-Count). */
export interface PaginaProdutos {
  itens: Produto[];
  total: number;
}
