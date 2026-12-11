import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { debounceTime, filter, map } from 'rxjs';

/** Componente raiz: menu lateral, barra superior com busca e a área das páginas. */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ReactiveFormsModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  private readonly menu = viewChild(MatSidenav);

  /** true em telas estreitas: o menu lateral vira uma gaveta (modo "over"). */
  protected readonly telaPequena = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 960px)')
      .pipe(map((estado) => estado.matches)),
    { initialValue: false },
  );

  /** Busca global da barra superior: filtra a listagem de produtos pelo nome. */
  protected readonly busca = new FormControl('', { nonNullable: true });

  constructor() {
    // URL → campo: a caixa de busca sempre mostra o ?busca= da URL atual
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.busca.value.trim() !== this.termoNaUrl()) {
          this.busca.setValue(this.termoNaUrl(), { emitEvent: false });
        }
        if (this.telaPequena()) {
          this.menu()?.close();
        }
      });

    // Campo → URL: pesquisa enquanto o usuário digita (com debounce de 400 ms)
    this.busca.valueChanges.pipe(debounceTime(400), takeUntilDestroyed()).subscribe(() => this.pesquisar());
  }

  /** Navega para /produtos?busca=termo (mantendo os outros filtros quando já está na listagem). */
  protected pesquisar(): void {
    const termo = this.busca.value.trim();
    const naListagem = this.estaNaListagem();
    if ((naListagem && termo === this.termoNaUrl()) || (!naListagem && termo === '')) {
      return; // nada mudou
    }
    this.router.navigate(['/produtos'], {
      queryParams: { busca: termo || null, pagina: null },
      queryParamsHandling: naListagem ? 'merge' : undefined,
    });
  }

  private termoNaUrl(): string {
    return this.router.parseUrl(this.router.url).queryParamMap.get('busca')?.trim() ?? '';
  }

  private estaNaListagem(): boolean {
    const segmentos = this.router.parseUrl(this.router.url).root.children['primary']?.segments ?? [];
    return segmentos.map((s) => s.path).join('/') === 'produtos';
  }
}
