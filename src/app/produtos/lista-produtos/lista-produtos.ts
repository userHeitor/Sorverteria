import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, ParamMap, Params, Router, RouterLink } from '@angular/router';
import { Subject, catchError, combineLatest, debounceTime, filter, map, of, startWith, switchMap, tap } from 'rxjs';

import { NotificacaoService } from '../../core/notificacao.service';
import { ConfirmDialog, DadosConfirmacao } from '../../shared/confirm-dialog/confirm-dialog';
import { SlugPipe } from '../../shared/slug.pipe';
import {
  CAMPOS_ORDENAVEIS,
  CATEGORIAS,
  CampoOrdenavel,
  FiltroProdutos,
  PaginaProdutos,
  Produto,
} from '../model/produto';
import { ProdutosService } from '../service/produtos.service';

type IdColuna = 'id' | 'name' | 'description' | 'category' | 'price';

interface ColunaTabela {
  id: IdColuna;
  rotulo: string;
  ordenavel: boolean;
}

/** Todas as colunas que a tabela sabe exibir. O usuário escolhe quais ficam visíveis. */
const COLUNAS: ColunaTabela[] = [
  { id: 'id', rotulo: 'ID', ordenavel: true },
  { id: 'name', rotulo: 'Nome', ordenavel: true },
  { id: 'description', rotulo: 'Descrição', ordenavel: false },
  { id: 'category', rotulo: 'Categoria', ordenavel: true },
  { id: 'price', rotulo: 'Preço', ordenavel: true },
];

const ITENS_POR_PAGINA_PADRAO = 10;
const CHAVE_COLUNAS = 'produtos.colunas-visiveis';

@Component({
  selector: 'app-lista-produtos',
  imports: [
    CurrencyPipe,
    SlugPipe,
    ReactiveFormsModule,
    RouterLink,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatProgressBarModule,
  ],
  templateUrl: './lista-produtos.html',
  styleUrl: './lista-produtos.scss',
})
export class ListaProdutos {
  private readonly service = inject(ProdutosService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly notificacao = inject(NotificacaoService);

  protected readonly categorias = CATEGORIAS;
  protected readonly colunas = COLUNAS;
  protected readonly opcoesItensPorPagina = [5, 10, 20, 50];

  // ---------- Estado da tela (signals) ----------
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly total = signal(0);
  protected readonly carregando = signal(true);

  /** Filtros atuais. A URL (query params) é a fonte única da verdade. */
  protected readonly filtro = toSignal(this.route.queryParamMap.pipe(map(lerFiltroDaUrl)), {
    requireSync: true,
  });

  protected readonly temFiltros = computed(() => {
    const f = this.filtro();
    return f.busca !== '' || f.categoria !== '' || f.precoMin !== null || f.precoMax !== null;
  });

  /** Colunas dinâmicas: as escolhidas no menu "Colunas" + a coluna fixa de ações. */
  protected readonly colunasVisiveis = signal<IdColuna[]>(lerColunasSalvas());
  protected readonly colunasExibidas = computed(() => [...this.colunasVisiveis(), 'acoes']);

  /** Formulário reativo da barra de filtros (categoria e faixa de preço). */
  protected readonly formFiltros = inject(FormBuilder).group({
    categoria: [''],
    precoMin: [null as number | null],
    precoMax: [null as number | null],
  });

  private readonly recarregar$ = new Subject<void>();

  constructor() {
    // 1) A URL mudou (ou pedimos uma recarga) → busca a página de produtos na API.
    //    switchMap cancela a requisição anterior se o usuário mudar o filtro rápido.
    combineLatest([
      this.route.queryParamMap.pipe(map(lerFiltroDaUrl)),
      this.recarregar$.pipe(startWith(undefined)),
    ])
      .pipe(
        tap(([filtro]) => {
          this.carregando.set(true);
          // Mantém a barra de filtros igual à URL (ex.: ao usar o botão "voltar" do navegador)
          this.formFiltros.patchValue(
            { categoria: filtro.categoria, precoMin: filtro.precoMin, precoMax: filtro.precoMax },
            { emitEvent: false },
          );
        }),
        switchMap(([filtro]) =>
          this.service.listar(filtro).pipe(
            catchError((erro) => {
              this.notificacao.erroHttp('carregar os produtos', erro);
              return of<PaginaProdutos>({ itens: [], total: 0 });
            }),
            map((pagina) => ({ filtro, pagina })),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ filtro, pagina }) => {
        // Página que não existe mais (ex.: excluímos o último item da última página) → vai para a última.
        const ultimaPagina = Math.max(1, Math.ceil(pagina.total / filtro.itensPorPagina));
        if (pagina.itens.length === 0 && filtro.pagina > ultimaPagina) {
          this.atualizarUrl({ pagina: ultimaPagina > 1 ? ultimaPagina : null });
          return;
        }
        this.produtos.set(pagina.itens);
        this.total.set(pagina.total);
        this.carregando.set(false);
      });

    // 2) O usuário mexeu nos filtros → grava na URL e volta para a página 1.
    this.formFiltros.valueChanges
      .pipe(debounceTime(400), takeUntilDestroyed())
      .subscribe(({ categoria, precoMin, precoMax }) =>
        this.atualizarUrl({
          categoria: categoria || null,
          precoMin: precoMin ?? null,
          precoMax: precoMax ?? null,
          pagina: null,
        }),
      );

    // 3) Lembra as colunas escolhidas entre as visitas.
    effect(() => localStorage.setItem(CHAVE_COLUNAS, JSON.stringify(this.colunasVisiveis())));
  }

  /** MatSort: clicou no cabeçalho de uma coluna. */
  protected ordenar(sort: Sort): void {
    this.atualizarUrl({
      ordenarPor: sort.direction ? sort.active : null,
      ordem: sort.direction || null,
      pagina: null,
    });
  }

  /** MatPaginator: trocou de página ou de quantidade de itens por página. */
  protected mudarPagina(evento: PageEvent): void {
    this.atualizarUrl({
      pagina: evento.pageIndex > 0 ? evento.pageIndex + 1 : null,
      itens: evento.pageSize !== ITENS_POR_PAGINA_PADRAO ? evento.pageSize : null,
    });
  }

  protected limparBusca(): void {
    this.atualizarUrl({ busca: null, pagina: null });
  }

  protected limparFiltros(): void {
    this.atualizarUrl({ busca: null, categoria: null, precoMin: null, precoMax: null, pagina: null });
  }

  protected alternarColuna(id: IdColuna): void {
    this.colunasVisiveis.update((atuais) => {
      const novas = atuais.includes(id) ? atuais.filter((c) => c !== id) : [...atuais, id];
      // Mantém a ordem original e pelo menos uma coluna visível
      const ordenadas = COLUNAS.map((c) => c.id).filter((c) => novas.includes(c));
      return ordenadas.length > 0 ? ordenadas : atuais;
    });
  }

  /** Abre o modal de confirmação e, se confirmado, exclui o produto na API. */
  protected excluir(produto: Produto): void {
    this.dialog
      .open<ConfirmDialog, DadosConfirmacao, boolean>(ConfirmDialog, {
        data: {
          titulo: 'Excluir produto',
          mensagem: 'Tem certeza de que deseja excluir este produto? Esta ação não pode ser desfeita.',
          destaque: produto.name,
          textoConfirmar: 'Excluir',
          perigo: true,
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmado) => confirmado === true),
        switchMap(() => this.service.excluir(produto.id)),
      )
      .subscribe({
        next: () => {
          this.notificacao.sucesso(`Produto "${produto.name}" excluído com sucesso.`);
          this.recarregar$.next();
        },
        error: (erro) => this.notificacao.erroHttp('excluir o produto', erro),
      });
  }

  /** Atualiza só os query params informados, mantendo os demais (merge). */
  private atualizarUrl(params: Params): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: params, queryParamsHandling: 'merge' });
  }
}

/** Converte os query params da URL em um objeto de filtro tipado e validado. */
function lerFiltroDaUrl(params: ParamMap): FiltroProdutos {
  const ordenarPor = params.get('ordenarPor') ?? '';
  const itens = lerNumero(params.get('itens')) ?? ITENS_POR_PAGINA_PADRAO;
  return {
    busca: params.get('busca')?.trim() ?? '',
    categoria: params.get('categoria') ?? '',
    precoMin: lerNumero(params.get('precoMin')),
    precoMax: lerNumero(params.get('precoMax')),
    pagina: Math.max(1, Math.trunc(lerNumero(params.get('pagina')) ?? 1)),
    itensPorPagina: Math.min(100, Math.max(1, Math.trunc(itens))),
    ordenarPor: (CAMPOS_ORDENAVEIS as readonly string[]).includes(ordenarPor)
      ? (ordenarPor as CampoOrdenavel)
      : '',
    ordem: params.get('ordem') === 'desc' ? 'desc' : 'asc',
  };
}

function lerNumero(valor: string | null): number | null {
  if (valor === null || valor.trim() === '') {
    return null;
  }
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function lerColunasSalvas(): IdColuna[] {
  const todas = COLUNAS.map((c) => c.id);
  try {
    const salvas: unknown = JSON.parse(localStorage.getItem(CHAVE_COLUNAS) ?? 'null');
    if (Array.isArray(salvas)) {
      const validas = todas.filter((id) => salvas.includes(id));
      if (validas.length > 0) {
        return validas;
      }
    }
  } catch {
    // valor inválido no localStorage: usa todas as colunas
  }
  return todas;
}
