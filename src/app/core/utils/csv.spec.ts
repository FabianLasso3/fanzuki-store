import { parseCsv } from './csv';

describe('parseCsv', () => {
  it('separa filas y columnas', () => {
    expect(parseCsv('a,b\n1,2\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('respeta comas, saltos de línea y comillas escapadas dentro de un campo', () => {
    const csv = 'nombre,precio\n"Figura ""Goku"", edición\nespecial","85,000"';
    expect(parseCsv(csv)).toEqual([
      ['nombre', 'precio'],
      ['Figura "Goku", edición\nespecial', '85,000'],
    ]);
  });

  it('ignora los \\r de los finales de línea de Windows', () => {
    expect(parseCsv('a,b\r\n1,2\r\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });
});
