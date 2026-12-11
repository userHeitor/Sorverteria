import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

/** Dados recebidos pelo modal de confirmação. */
export interface DadosConfirmacao {
  titulo: string;
  mensagem: string;
  /** Texto exibido em destaque, por exemplo o nome do produto. */
  destaque?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  /** Deixa o botão de confirmação vermelho (ações destrutivas). */
  perigo?: boolean;
}

/**
 * Modal genérico de confirmação (MatDialog).
 * Fecha com true quando o usuário confirma e com false quando cancela.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
})
export class ConfirmDialog {
  protected readonly dados = inject<DadosConfirmacao>(MAT_DIALOG_DATA);
}
