# Fanzuki Store

Tienda en línea de figuras de anime, peluches y llaveros, con envíos a toda Colombia. Está en producción en **[fanzuki.store](https://fanzuki.store)**.

El catálogo se administra desde una hoja de Google Sheets, el carrito se guarda en el navegador y el pedido se envía por WhatsApp con los datos de envío listos para hacer la guía.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular) ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript) ![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest)

## Funcionalidades

- Catálogo en vivo desde Google Sheets (CSV publicado): precios, stock, descuentos, etiquetas, destacados y visibilidad se cambian sin tocar código.
- Filtros por categoría y serie, búsqueda sin importar tildes ni mayúsculas, y orden por precio o novedades. Los agotados quedan al final.
- Carrito con límite por stock, guardado en `localStorage` y ajustado solo si el stock cambia.
- Barra de progreso hacia el envío gratis y aviso de productos que se apartan con abono.
- Formulario de envío con validaciones colombianas (celular de 10 dígitos que empieza por 3, cédula de 6 a 10 números) y pedido armado para WhatsApp.
- Imagen grande del producto, notificaciones, accesibilidad con teclado (foco, Escape, `inert`, `aria-*`).
- Página propia por producto (`/producto/:slug`) con foto grande, descripción, botón de WhatsApp con el producto, compartir y productos relacionados.
- Tema de Navidad automático (diciembre al 6 de enero, hora de Colombia).
- SEO: portada y páginas de producto prerenderizadas, metadatos por página, datos estructurados de schema.org (Store, ItemList, Product, política de devoluciones) y sitemap generado en cada build.
- Estadísticas de eventos con GoatCounter (sin cookies).

## Stack y decisiones técnicas

| Tema | Decisión |
| --- | --- |
| Framework | Angular 22 con componentes standalone y detección de cambios sin Zone.js (zoneless) |
| Estado | Signals (`signal`, `computed`, `linkedSignal`, `effect`) en servicios; sin librerías externas |
| Componentes | `ChangeDetectionStrategy.OnPush`, `input()`, control flow nuevo (`@if`, `@for`, `@switch`, `@let`) |
| Formularios | Reactive Forms tipados (`NonNullableFormBuilder`) con validadores propios |
| Rutas | Carga diferida con `loadComponent`, página 404 y scroll a secciones con compensación del encabezado fijo |
| Renderizado | Prerender (SSG) de la portada y de cada producto (`getPrerenderParams`) + hidratación con `withEventReplay()`; el resto de rutas en el cliente |
| Imágenes | `NgOptimizedImage` (carga diferida y tamaños responsivos) |
| Pruebas | Vitest con el builder `@angular/build:unit-test` |
| Despliegue | GitHub Actions → GitHub Pages con dominio propio |

### Cómo llegan los productos

1. En el build, `scripts/sync-catalog.mjs` descarga la hoja y la guarda como respaldo (`catalog-snapshot.ts`). Con ese respaldo se prerenderiza la portada, así el HTML ya trae los productos para Google y para la primera carga.
2. En el navegador, después de hidratar, `CatalogService` vuelve a pedir la hoja y reemplaza el respaldo por los datos en vivo.
3. Si la hoja no responde, la tienda sigue funcionando con el respaldo.

El carrito se recupera también después de hidratar, para que el primer render del navegador coincida con el HTML del servidor.

## Estructura

```
src/app/
├── core/                    Lógica sin interfaz
│   ├── catalog/             Lectura del CSV, consultas, servicio del catálogo y estado de filtros
│   ├── cart/                Estado del carrito y acción de agregar
│   ├── order/               Mensaje del pedido, validadores y enlaces de WhatsApp
│   ├── config/              Configuración de la tienda (InjectionToken) y categorías
│   ├── seo/ analytics/ ui/ navigation/ storage/ utils/ models/
├── shared/                  Componentes reutilizables (tarjeta de producto, precio, íconos), pipe y directiva
├── layout/                  Encabezado, pie, carrito, imagen grande, notificaciones
└── features/
    ├── home/                Portada y sus secciones
    └── not-found/           Página 404
```

Las funciones de lógica (`catalog-parser`, `catalog-query`, `order-message`, `shipping-form`) son puras y no dependen de Angular, así se prueban sin montar componentes.

## Correrlo en local

Requiere Node.js 22.22+ o 24.15+.

```bash
npm install
npm start            # http://localhost:4200
npm run test:ci      # pruebas unitarias
npm run build        # build de producción en dist/fanzuki-store/browser
npm run sync:catalog # actualiza el respaldo del catálogo desde la hoja
```

## Administrar el catálogo

La hoja de Google tiene estas columnas (el orden no importa, se leen por nombre):

| Columna | Uso |
| --- | --- |
| `id` | Número único del producto |
| `nombre`, `precio` | Obligatorias |
| `categoria` | `figuras`, `llaveros`, `peluches`, `accesorios`... (o su nombre) |
| `stock` | Unidades; `0` = agotado, vacío = 1 |
| `etiqueta` | `nuevo`, `popular`, `combo` o `pronto` |
| `destacado` | Posición en destacados (1 a 5) |
| `imagen` | Nombre del archivo en `public/assets/productos/` o una URL |
| `visible` | `no` para ocultarlo |
| `descuento` | Porcentaje |
| `serie` | Si está vacía, se deduce del nombre |

Para usar otra hoja, cambia `sheetCsvUrl` en `src/app/core/config/store-config.ts`.

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`: pruebas, sincronización del catálogo, build y publicación en GitHub Pages. También corre una vez al día para que el HTML prerenderizado tenga el catálogo actualizado.

En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**. El dominio se configura en esa misma página (el archivo `public/CNAME` lo conserva).

---

Hecho por [Fabián Lasso](https://github.com/fabianlasso3).
