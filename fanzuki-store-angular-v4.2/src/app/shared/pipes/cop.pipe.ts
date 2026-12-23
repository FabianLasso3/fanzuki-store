import { Pipe, PipeTransform } from '@angular/core';

import { formatCop } from '../../core/utils/text';

/** Precio en pesos colombianos: `{{ 85000 | cop }}` → "$85.000". */
@Pipe({ name: 'cop' })
export class CopPipe implements PipeTransform {
  transform(value: number): string {
    return formatCop(value);
  }
}
