import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

import { NotificacaoService } from '../core/notificacao.service';
import { Produto } from '../produtos/model/produto';
import { ProdutosService } from '../produtos/service/produtos.service';
import { SlugPipe } from '../shared/slug.pipe';

interface ResumoCategoria {
  nome: string;
  quantidade: number;
  percentual: number;
}

/** Visão geral do cardápio: indicadores calculados com computed signals. */
@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, SlugPipe, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly service = inject(ProdutosService);
  private readonly notificacao = inject(NotificacaoService);

  /** Lista completa vinda da API (undefined enquanto carrega). */
  protected readonly produtos = toSignal(
    this.service.listarTodos().pipe(
      catchError((erro) => {
        this.notificacao.erroHttp('carregar o dashboard', erro);
        return of<Produto[]>([]);
      }),
    ),
  );

  protected readonly carregando = computed(() => this.produtos() === undefined);
  protected readonly totalProdutos = computed(() => this.produtos()?.length ?? 0);

  protected readonly precoMedio = computed(() => {
    const lista = this.produtos() ?? [];
    return lista.length ? lista.reduce((soma, p) => soma + p.price, 0) / lista.length : 0;
  });

  protected readonly maisCaro = computed(() =>
    (this.produtos() ?? []).reduce<Produto | null>(
      (maior, p) => (maior === null || p.price > maior.price ? p : maior),
      null,
    ),
  );

  protected readonly porCategoria = computed<ResumoCategoria[]>(() => {
    const contagem = new Map<string, number>();
    for (const produto of this.produtos() ?? []) {
      contagem.set(produto.category, (contagem.get(produto.category) ?? 0) + 1);
    }
    const maior = Math.max(1, ...contagem.values());
    return [...contagem.entries()]
      .map(([nome, quantidade]) => ({ nome, quantidade, percentual: (quantidade / maior) * 100 }))
      .sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome));
  });

  protected readonly recentes = computed(() =>
    [...(this.produtos() ?? [])].sort((a, b) => b.id - a.id).slice(0, 5),
  );
}
