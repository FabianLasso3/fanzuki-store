#!/usr/bin/env node
/**
 * Descarga el catálogo publicado de Google Sheets y lo guarda como respaldo en
 * src/app/core/catalog/catalog-snapshot.ts.
 *
 * El respaldo se usa para el HTML prerenderizado (SEO) y si la hoja no responde.
 * Si la descarga falla, se conserva el respaldo anterior y el script termina sin error,
 * para que el despliegue no se caiga por un problema de red.
 *
 * Uso: npm run sync:catalog   (o CATALOG_CSV_URL=... npm run sync:catalog)
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const configPath = fileURLToPath(new URL('src/app/core/config/store-config.ts', root));
const snapshotPath = fileURLToPath(new URL('src/app/core/catalog/catalog-snapshot.ts', root));

async function sheetUrl() {
  if (process.env.CATALOG_CSV_URL) return process.env.CATALOG_CSV_URL;
  const config = await readFile(configPath, 'utf8');
  const match = config.match(/sheetCsvUrl:\s*'([^']+)'/);
  return match?.[1] ?? '';
}

async function main() {
  const url = await sheetUrl();
  if (!url) {
    console.warn('[sync-catalog] No hay URL de la hoja; se conserva el respaldo actual.');
    return;
  }

  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`La hoja respondió ${response.status}`);
  const csv = (await response.text()).replace(/\r\n/g, '\n').trim() + '\n';

  const header = csv.slice(0, csv.indexOf('\n')).toLowerCase();
  if (!header.includes('nombre') || !header.includes('precio')) {
    throw new Error('El CSV no tiene las columnas "nombre" y "precio"');
  }

  const rows = csv.split('\n').filter((line) => line.trim()).length - 1;
  const file =
    '// Archivo generado por scripts/sync-catalog.mjs. No editar a mano.\n' +
    `// Última sincronización: ${new Date().toISOString()} (${rows} filas)\n` +
    `export const CATALOG_SNAPSHOT_CSV: string = ${JSON.stringify(csv)};\n`;
  await writeFile(snapshotPath, file, 'utf8');
  console.log(`[sync-catalog] Respaldo actualizado con ${rows} filas.`);
}

main().catch((error) => {
  console.warn(
    `[sync-catalog] No se pudo actualizar (${error.message}); se conserva el respaldo actual.`,
  );
});
