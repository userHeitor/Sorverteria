import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CanDeactivateFn } from '@angular/router';
import { map } from 'rxjs';

import { ConfirmDialog, DadosConfirmacao } from '../../shared/confirm-dialog/confirm-dialog';

/** Componentes que podem ter alterações não salvas (ex.: o formulário de produto). */
export interface ComAlteracoesPendentes {
  temAlteracoesPendentes(): boolean;
}

/**
 * Guard de rota (CanDeactivate): antes de sair de um formulário alterado e não salvo,
 * pergunta ao usuário se ele quer mesmo descartar as alterações.
 */
export const alteracoesPendentesGuard: CanDeactivateFn<ComAlteracoesPendentes> = (componente) => {
  if (!componente.temAlteracoesPendentes()) {
    return true;
  }

  return inject(MatDialog)
    .open<ConfirmDialog, DadosConfirmacao, boolean>(ConfirmDialog, {
      data: {
        titulo: 'Descartar alterações?',
        mensagem: 'O formulário tem alterações que ainda não foram salvas. Deseja sair mesmo assim?',
        textoConfirmar: 'Descartar',
        textoCancelar: 'Continuar editando',
        perigo: true,
      },
    })
    .afterClosed()
    .pipe(map((descartar) => descartar === true));
};
