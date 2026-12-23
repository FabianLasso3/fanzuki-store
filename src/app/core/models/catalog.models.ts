/** Etiqueta visible en la tarjeta del producto. */
export type ProductTag = 'new' | 'hot' | 'combo' | 'soon' | '';

/** Orden disponible en el catálogo. */
export type SortOption = 'default' | 'new' | 'low' | 'high';

/** Valor que representa "sin filtro" en categoría y serie. */
export const ALL = 'all';

export interface Category {
  readonly id: string;
  readonly name: string;
  /** Nombre en japonés que se muestra como acento visual. */
  readonly jp: string;
}

export interface Product {
  readonly id: number;
  /** Identificador para la URL de su página: /producto/<slug>. */
  readonly slug: string;
  readonly name: string;
  readonly category: string;
  /** Precio final en COP, con el descuento ya aplicado. */
  readonly price: number;
  /** Precio antes del descuento, o `null` si no tiene descuento. */
  readonly oldPrice: number | null;
  /** Porcentaje de descuento (0 = sin descuento). */
  readonly discount: number;
  /** Ruta absoluta de la foto, o cadena vacía para usar el ícono de la categoría. */
  readonly image: string;
  readonly tag: ProductTag;
  /** Posición en la sección de destacados (0 = no aparece). */
  readonly rank: number;
  readonly stock: number;
  readonly description: string;
  readonly series: string;
}

export interface SeriesOption {
  readonly name: string;
  readonly count: number;
}

export interface CatalogCriteria {
  readonly category: string;
  readonly series: string;
  readonly query: string;
  readonly sort: SortOption;
}

export const isInStock = (product: Product): boolean => product.stock > 0;
