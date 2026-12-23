/** Minúsculas y sin tildes, para comparar textos al buscar. */
export const normalizeText = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Convierte un texto en un identificador para URLs y eventos de analítica. */
export const slugify = (value: string): string =>
  normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Formato de pesos colombianos: 85000 → "$85.000". */
export const formatCop = (value: number): string => '$' + Math.round(value).toLocaleString('es-CO');

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

/** Entero a partir de un texto como "85,000" o "$ 85.000"; 0 si no hay números. */
export const toInteger = (value: string): number => {
  const parsed = Number.parseInt(onlyDigits(value), 10);
  return Number.isFinite(parsed) ? parsed : 0;
};
