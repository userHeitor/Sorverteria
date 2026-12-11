import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe customizado que transforma um texto em "slug" (sem acentos, minúsculo, com hífens).
 * Ex.: {{ 'Taça e Sundae' | slug }} → 'taca-e-sundae'.
 * Usado para escolher a cor de cada categoria no CSS ([data-categoria='taca-e-sundae']).
 */
@Pipe({ name: 'slug' })
export class SlugPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    return (valor ?? '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '') // remove os acentos
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
