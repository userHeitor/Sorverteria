import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/**
 * Centraliza o feedback ao usuário com o MatSnackBar.
 * As classes 'snack-sucesso' e 'snack-erro' definem as cores (ver styles.scss).
 */
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly snackBar = inject(MatSnackBar);

  sucesso(mensagem: string): void {
    this.snackBar.open(mensagem, 'OK', { duration: 3500, panelClass: 'snack-sucesso' });
  }

  erro(mensagem: string): void {
    this.snackBar.open(mensagem, 'Fechar', { duration: 6000, panelClass: 'snack-erro' });
  }

  /** Converte um erro HTTP em uma mensagem amigável. Ex.: erroHttp('excluir o produto', erro) */
  erroHttp(acao: string, erro: unknown): void {
    let detalhe = '';
    if (erro instanceof HttpErrorResponse) {
      if (erro.status === 0) {
        detalhe = ' A API está fora do ar? Rode "npm run api".';
      } else if (erro.status === 404) {
        detalhe = ' Produto não encontrado.';
      } else {
        detalhe = ` (erro ${erro.status})`;
      }
    }
    this.erro(`Não foi possível ${acao}.${detalhe}`);
  }
}
