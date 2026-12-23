import { Category } from '../models/catalog.models';

export const CATEGORIES: readonly Category[] = [
  { id: 'figuras', name: 'Figuras', jp: 'フィギュア' },
  { id: 'manga', name: 'Manga', jp: 'マンガ' },
  { id: 'llaveros', name: 'Llaveros', jp: 'キーホルダー' },
  { id: 'posters', name: 'Pósters', jp: 'ポスター' },
  { id: 'accesorios', name: 'Accesorios', jp: 'アクセサリー' },
  { id: 'peluches', name: 'Peluches', jp: 'ぬいぐるみ' },
  { id: 'hogar', name: 'Tazas y lámparas', jp: '雑貨' },
  { id: 'ropa', name: 'Ropa', jp: 'アパレル' },
];

export const DEFAULT_CATEGORY_ID = 'accesorios';

export const categoryName = (id: string): string =>
  CATEGORIES.find((category) => category.id === id)?.name ?? '';
