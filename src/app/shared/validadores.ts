import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Validador customizado: recusa textos formados apenas por espaços
 * (o Validators.required sozinho aceitaria "   ").
 */
export function semApenasEspacos(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (typeof valor === 'string' && valor.length > 0 && valor.trim().length === 0) {
    return { apenasEspacos: true };
  }
  return null;
}
