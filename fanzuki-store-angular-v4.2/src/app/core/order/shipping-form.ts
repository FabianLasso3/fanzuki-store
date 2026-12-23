import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { normalizeIdNumber, normalizeMobile } from './order-message';

/** Obligatorio, sin aceptar un campo lleno solo de espacios. */
export const requiredText: ValidatorFn = (
  control: AbstractControl<string>,
): ValidationErrors | null => (String(control.value ?? '').trim() ? null : { required: true });

/** Celular colombiano: 10 dígitos que empiezan por 3. Vacío lo valida `requiredText`. */
export const colombianMobile: ValidatorFn = (
  control: AbstractControl<string>,
): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  return !value || /^3\d{9}$/.test(normalizeMobile(value)) ? null : { mobile: true };
};

/** Cédula colombiana: entre 6 y 10 números. */
export const colombianIdNumber: ValidatorFn = (
  control: AbstractControl<string>,
): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  return !value || /^\d{6,10}$/.test(normalizeIdNumber(value)) ? null : { idNumber: true };
};

/** Nombre de cada campo tal como se le muestra al cliente en los errores. */
export const FIELD_LABELS: Readonly<Record<string, string>> = {
  nombre: 'nombre',
  cedula: 'cédula',
  celular: 'celular',
  departamento: 'departamento',
  ciudad: 'ciudad',
  direccion: 'dirección',
  barrio: 'barrio',
};

/** Un solo mensaje con todo lo que falta o está mal, en el orden del formulario. */
export function describeFormErrors(
  errors: ReadonlyArray<readonly [field: string, errors: ValidationErrors]>,
): string {
  const missing = errors
    .filter(([, e]) => e['required'])
    .map(([field]) => FIELD_LABELS[field] ?? field);
  const messages: string[] = [];
  if (missing.length) messages.push(`Falta: ${missing.join(', ')}.`);
  if (errors.some(([, e]) => e['mobile']))
    messages.push('El celular debe tener 10 dígitos y empezar por 3.');
  if (errors.some(([, e]) => e['idNumber']))
    messages.push('La cédula debe tener entre 6 y 10 números.');
  return messages.join(' ');
}

export const PAYMENT_OPTIONS = [
  { value: 'Contraentrega (pago al recibir)', label: 'Contraentrega: pagas al recibir' },
  {
    value: 'Transferencia (Nequi / Nu / Daviplata / Bancolombia)',
    label: 'Transferencia: Nequi, Nu, Daviplata o Bancolombia',
  },
] as const;

export const DEPARTMENTS: readonly string[] = [
  'Amazonas',
  'Antioquia',
  'Arauca',
  'Atlántico',
  'Bogotá D.C.',
  'Bolívar',
  'Boyacá',
  'Caldas',
  'Caquetá',
  'Casanare',
  'Cauca',
  'Cesar',
  'Chocó',
  'Córdoba',
  'Cundinamarca',
  'Guainía',
  'Guaviare',
  'Huila',
  'La Guajira',
  'Magdalena',
  'Meta',
  'Nariño',
  'Norte de Santander',
  'Putumayo',
  'Quindío',
  'Risaralda',
  'San Andrés y Providencia',
  'Santander',
  'Sucre',
  'Tolima',
  'Valle del Cauca',
  'Vaupés',
  'Vichada',
];
