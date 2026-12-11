import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { FiltroProdutos, PaginaProdutos, Produto, ProdutoPayload } from '../model/produto';

/**
 * Service responsável por toda a comunicação com a API REST (json-server).
 * Os componentes não conhecem URLs nem HttpClient: apenas chamam estes métodos.
 */
@Injectable({ providedIn: 'root' })
export class ProdutosService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/products';

  /**
   * GET /products com filtros, ordenação e paginação feitos no servidor.
   * Ex.: /products?_page=2&_limit=10&name_like=chocolate&category=Picolé&_sort=price&_order=desc
   */
  listar(filtro: FiltroProdutos): Observable<PaginaProdutos> {
    let params = new HttpParams()
      .set('_page', filtro.pagina)
      .set('_limit', filtro.itensPorPagina);

    if (filtro.busca) params = params.set('name_like', escaparRegex(filtro.busca));
    if (filtro.categoria) params = params.set('category', filtro.categoria);
    if (filtro.precoMin !== null) params = params.set('price_gte', filtro.precoMin);
    if (filtro.precoMax !== null) params = params.set('price_lte', filtro.precoMax);
    if (filtro.ordenarPor) {
      params = params.set('_sort', filtro.ordenarPor).set('_order', filtro.ordem);
    }

    // observe: 'response' devolve a resposta completa, para lermos o header X-Total-Count
    return this.http.get<Produto[]>(this.API_URL, { params, observe: 'response' }).pipe(
      map((resposta) => ({
        itens: resposta.body ?? [],
        total: Number(resposta.headers.get('X-Total-Count') ?? 0),
      })),
    );
  }

  /** GET /products sem paginação (usado pelos indicadores do dashboard). */
  listarTodos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.API_URL);
  }

  /** GET /products/:id */
  buscarPorId(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.API_URL}/${id}`);
  }

  /** POST /products */
  criar(produto: ProdutoPayload): Observable<Produto> {
    return this.http.post<Produto>(this.API_URL, produto);
  }

  /** PUT /products/:id */
  atualizar(id: number, produto: ProdutoPayload): Observable<Produto> {
    return this.http.put<Produto>(`${this.API_URL}/${id}`, produto);
  }

  /** DELETE /products/:id */
  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}

/**
 * O filtro name_like do json-server usa expressão regular. Escapamos os caracteres
 * especiais para que uma busca como "(" não gere erro 500 na API.
 */
function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
