/*
  CATÁLOGO DE FANZUKI STORE
  ---------------------------
  Catálogo real (actualizado 9 dic 2026). Edita precios y fotos aquí.
  - price: precio de venta en COP (sin puntos).
  - img: ruta de la foto (ej. "assets/productos/llavero-kunai.jpg"). Vacío = ilustración por categoría.
  - tag: "new" (NUEVO), "hot" (POPULAR), "combo" (COMBO), "soon" (LLEGA PRONTO, se puede apartar) o "" (sin etiqueta).
  - stock: unidades disponibles (0 = agotado). El carrito no deja pedir más de esto.
  - rank: posición en la sección de destacados (1, 2, 3...). 0 = no aparece en el ranking.
*/
const STORE_CONFIG = {
  name: "Fanzuki Store",
  whatsapp: "573154589693",
  instagram: "https://www.instagram.com/fanzuki.store/",
  tiktok: "https://www.tiktok.com/@fanzuki_store",
  facebook: "https://www.facebook.com/profile.php?id=61596839307871",
  marketplace: "https://www.facebook.com/marketplace/profile/61567695801644/",
  // Enlace CSV de la hoja de Google publicada (Archivo > Compartir > Publicar en la web > CSV).
  // Si está vacío o falla, la tienda usa la lista PRODUCTS de abajo.
  // Envío gratis desde este valor (COP). 0 = sin envío gratis.
  freeShipping: 150000,
  // Código de GoatCounter (lo de antes de .goatcounter.com). Vacío = sin estadísticas.
  goatcounter: "fanzuki",
  sheetCsv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTrywF90zrPLB57fnIDO0h9nHXs1vHKA_m-ywQlR7oTJjAyxADFY57t0hMFe4WNAKxGDVfZG1ZPSfmP/pub?gid=434621916&single=true&output=csv"
};

const CATEGORIES = [
  { id: "figuras",    name: "Figuras",          jp: "フィギュア" },
  { id: "manga",      name: "Manga",            jp: "マンガ" },
  { id: "llaveros",   name: "Llaveros",         jp: "キーホルダー" },
  { id: "posters",    name: "Pósters",          jp: "ポスター" },
  { id: "accesorios", name: "Accesorios",       jp: "アクセサリー" },
  { id: "peluches",   name: "Peluches",         jp: "ぬいぐるみ" },
  { id: "hogar",      name: "Tazas y lámparas", jp: "雑貨" },
  { id: "ropa",       name: "Ropa",             jp: "アパレル" }
];

const PRODUCTS = [
  { id: 1 , name: "Figura Goku comiendo hamburguesa - Dragon Ball", cat: "figuras", price: 85000, img: "assets/productos/goku-burger-v3.jpg", tag: "", rank: 0, stock: 0 },
  { id: 2 , name: "Figura Gohan Super Saiyan 2 articulada - Dragon Ball Z", cat: "figuras", price: 75000, img: "assets/productos/gohan-ss2-v3.jpg", tag: "", rank: 1, stock: 1 },
  { id: 3 , name: "Figura Luffy Gear 5 articulada - One Piece", cat: "figuras", price: 80000, img: "assets/productos/luffy-gear5-v3.jpg", tag: "soon", rank: 2, stock: 1 },
  { id: 4 , name: "Figura Gojo 31 cm - Jujutsu Kaisen", cat: "figuras", price: 65000, img: "assets/productos/gojo-v2.jpg", tag: "new", rank: 3, stock: 1 },
  { id: 5 , name: "Figura Tanjiro Dragón de Agua - Demon Slayer", cat: "figuras", price: 60000, img: "assets/productos/tanjiro-v2.jpg", tag: "new", rank: 4, stock: 1 },
  { id: 6 , name: "Figura Naruto modo Sabio de los Seis Caminos", cat: "figuras", price: 70000, img: "assets/productos/naruto-sabio-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 7 , name: "Figura Luffy Haki - One Piece", cat: "figuras", price: 65000, img: "assets/productos/luffy-haki-v3.jpg", tag: "", rank: 0, stock: 0 },
  { id: 8 , name: "Figura Sukuna (Yuji doble cara) - Jujutsu Kaisen", cat: "figuras", price: 65000, img: "assets/productos/yuji-doble-v2.jpg", tag: "new", rank: 5, stock: 1 },
  { id: 9 , name: "Figura Guts con espada - Berserk", cat: "figuras", price: 60000, img: "assets/productos/guts-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 10, name: "Figura Kakashi Raikiri - Naruto", cat: "figuras", price: 55000, img: "assets/productos/kakashi-raikiri-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 11, name: "Figura Yuji Itadori - Jujutsu Kaisen", cat: "figuras", price: 50000, img: "assets/productos/yuji-v2.jpg", tag: "", rank: 0, stock: 1 },
  { id: 12, name: "Figura Goku niño en moto - Dragon Ball", cat: "figuras", price: 50000, img: "assets/productos/goku-moto-v2.jpg", tag: "new", rank: 0, stock: 1 },
  { id: 13, name: "Figura Kakashi chibi - Naruto", cat: "figuras", price: 40000, img: "assets/productos/kakashi-chibi-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 14, name: "Figura Hollow Knight", cat: "figuras", price: 30000, img: "assets/productos/hollow-v2.jpg", tag: "new", rank: 0, stock: 1 },
  { id: 15, name: "Set 5 figuras chibi durmiendo - Demon Slayer", cat: "figuras", price: 80000, img: "assets/productos/chibi-ds-v3.jpg", tag: "combo", rank: 0, stock: 1 },
  { id: 16, name: "Figura chibi durmiendo - Demon Slayer (unidad)", cat: "figuras", price: 20000, img: "assets/productos/chibi-ds-v3.jpg", tag: "soon", rank: 0, stock: 5 },
  { id: 17, name: "Figurita pixel naranja para escritorio", cat: "figuras", price: 20000, img: "assets/productos/claude-v3.jpg", tag: "", rank: 0, stock: 2 },
  { id: 18, name: "Peluche Naruto", cat: "peluches", price: 45000, img: "assets/productos/peluche-naruto-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 19, name: "Peluche Yoshi", cat: "peluches", price: 35000, img: "assets/productos/peluche-yoshi-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 20, name: "Llavero Pokémon (Pikachu o Charmander)", cat: "llaveros", price: 15000, img: "assets/productos/llavero-pokemon-v3.jpg", tag: "soon", rank: 0, stock: 2 },
  { id: 21, name: "Llavero de metal barco Thousand Sunny - One Piece", cat: "llaveros", price: 15000, img: "assets/productos/llavero-sunny-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 22, name: "Llavero sombrero de paja - One Piece", cat: "llaveros", price: 10000, img: "assets/productos/llavero-sombrero-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 23, name: "Llavero de metal espada", cat: "llaveros", price: 10000, img: "assets/productos/llavero-espada-v3.jpg", tag: "soon", rank: 0, stock: 1 },
  { id: 24, name: "Llavero acrílico Gojo - Jujutsu Kaisen", cat: "llaveros", price: 10000, img: "assets/productos/llavero-gojo-v3.jpg", tag: "soon", rank: 0, stock: 1 }
];
