import { Injectable } from '@angular/core';

const STORE_TIME_ZONE = 'America/Bogota';

/** Temporada de Navidad: todo diciembre y hasta el 6 de enero (Reyes), en hora de Colombia. */
export function isChristmasSeason(date: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: STORE_TIME_ZONE,
    month: 'numeric',
    day: 'numeric',
  })
    .formatToParts(date)
    .reduce<Record<string, number>>(
      (acc, part) => ({ ...acc, [part.type]: Number(part.value) }),
      {},
    );
  return parts['month'] === 12 || (parts['month'] === 1 && parts['day'] <= 6);
}

/**
 * Temas de temporada. Se activan y desactivan solos según la fecha, así no hay que
 * acordarse de quitar la decoración de Navidad en enero.
 */
@Injectable({ providedIn: 'root' })
export class SeasonService {
  readonly isChristmas = isChristmasSeason(new Date());
}
