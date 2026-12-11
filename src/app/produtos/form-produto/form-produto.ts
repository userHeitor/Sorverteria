import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { NotificacaoService } from '../../core/notificacao.service';
import { semApenasEspacos } from '../../shared/validadores';
import { ComAlteracoesPendentes } from '../guards/alteracoes-pendentes.guard';
import { CATEGORIAS, ProdutoPayload } from '../model/produto';
import { ProdutosService } from '../service/produtos.service';

type CampoFormulario = 'name' | 'description' | 'price' | 'category';

/**
 * Formulário único para CADASTRAR (/produtos/novo) e EDITAR (/produtos/:id/editar).
 * O modo é definido pela presença do parâmetro :id na rota.
 */
@Component({
  selector: 'app-form-produto',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  templateUrl: './form-produto.html',
  styleUrl: './form-produto.scss',
})
export class FormProduto implements ComAlteracoesPendentes {
  private readonly service = inject(ProdutosService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notificacao = inject(NotificacaoService);

  protected readonly categorias = CATEGORIAS;

  /** A rota /produtos/:id/editar tem o parâmetro :id; a rota /produtos/novo não tem. */
  private readonly idDaRota = this.route.snapshot.paramMap.get('id');
  protected readonly modoEdicao = this.idDaRota !== null;
  protected readonly id = lerId(this.idDaRota);

  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);

  /** Reactive Form com as validações de cada campo. */
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, semApenasEspacos, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.required, semApenasEspacos, Validators.minLength(10), Validators.maxLength(300)]],
    price: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(1000)]],
    category: ['', Validators.required],
  });

  constructor() {
    if (this.modoEdicao && this.id === null) {
      this.notificacao.erro('Endereço de edição inválido.');
      this.voltarParaLista();
    } else if (this.id !== null) {
      // Edição: busca o produto na API e pré-preenche o formulário
      this.carregando.set(true);
      this.service.buscarPorId(this.id).subscribe({
        next: (produto) => {
          this.form.patchValue(produto);
          this.carregando.set(false);
        },
        error: (erro) => {
          this.notificacao.erroHttp('carregar o produto', erro);
          this.voltarParaLista();
        },
      });
    }
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // exibe as mensagens de erro de todos os campos
      this.notificacao.erro('Verifique os campos destacados antes de salvar.');
      return;
    }

    const { name, description, price, category } = this.form.getRawValue();
    const produto: ProdutoPayload = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
    };

    this.salvando.set(true);
    const requisicao =
      this.id !== null ? this.service.atualizar(this.id, produto) : this.service.criar(produto);

    requisicao.subscribe({
      next: (salvo) => {
        this.form.markAsPristine(); // nada pendente: o guard não precisa perguntar
        this.notificacao.sucesso(
          this.modoEdicao
            ? `Produto "${salvo.name}" atualizado com sucesso!`
            : `Produto "${salvo.name}" cadastrado com sucesso!`,
        );
        this.voltarParaLista();
      },
      error: (erro) => {
        this.salvando.set(false);
        this.notificacao.erroHttp(this.modoEdicao ? 'atualizar o produto' : 'cadastrar o produto', erro);
      },
    });
  }

  /** Mensagem de erro do campo, exibida no <mat-error>. */
  protected erro(campo: CampoFormulario): string {
    const controle = this.form.controls[campo];
    if (controle.hasError('required')) return 'Campo obrigatório.';
    if (controle.hasError('apenasEspacos')) return 'Não pode conter apenas espaços.';
    if (controle.hasError('minlength')) {
      return `Digite pelo menos ${controle.getError('minlength').requiredLength} caracteres.`;
    }
    if (controle.hasError('maxlength')) {
      return `Use no máximo ${controle.getError('maxlength').requiredLength} caracteres.`;
    }
    if (controle.hasError('min')) return 'O preço deve ser maior que zero.';
    if (controle.hasError('max')) return 'O preço máximo é R$ 1.000,00.';
    return '';
  }

  /** Usado pelo guard de rota para avisar sobre alterações não salvas. */
  temAlteracoesPendentes(): boolean {
    return this.form.dirty && !this.salvando();
  }

  private voltarParaLista(): void {
    this.router.navigate(['/produtos'], { queryParamsHandling: 'preserve' });
  }
}

function lerId(valor: string | null): number | null {
  const id = Number(valor);
  return valor !== null && Number.isInteger(id) && id > 0 ? id : null;
}
