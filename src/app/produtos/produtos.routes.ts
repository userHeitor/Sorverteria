import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { Routes } from '@angular/router';

import { PaginatorIntlPtBr } from '../core/paginator-intl-pt-br';
import { FormProduto } from './form-produto/form-produto';
import { alteracoesPendentesGuard } from './guards/alteracoes-pendentes.guard';
import { ListaProdutos } from './lista-produtos/lista-produtos';

/**
 * Rotas da área de produtos. Este arquivo inteiro é carregado sob demanda
 * (loadChildren no app.routes.ts): só é baixado quando o usuário abre /produtos.
 */
export default [
  {
    path: '',
    providers: [
      { provide: MatPaginatorIntl, useClass: PaginatorIntlPtBr },
      { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
    ],
    children: [
      { path: '', title: 'Produtos · Sorveteria', component: ListaProdutos },
      {
        path: 'novo',
        title: 'Novo produto · Sorveteria',
        component: FormProduto,
        canDeactivate: [alteracoesPendentesGuard],
      },
      {
        path: ':id/editar',
        title: 'Editar produto · Sorveteria',
        component: FormProduto,
        canDeactivate: [alteracoesPendentesGuard],
      },
    ],
  },
] satisfies Routes;
