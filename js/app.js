function fzStart() {
  "use strict";

  /* ---------- Descuentos (columna "descuento" de la hoja, en %) ---------- */
  PRODUCTS.forEach(p => {
    const d = Number(p.off) || 0;
    if (d > 0 && d < 100 && !p.oldPrice) {
      p.oldPrice = p.price;
      p.price = Math.round(p.price * (1 - d / 100) / 1000) * 1000;
    }
  });
  const priceHTML = p => p.oldPrice
    ? `${money(p.price)} <s class="p-old">${money(p.oldPrice)}</s> <span class="p-off">-${p.off}%</span>`
    : money(p.price);

  /* ---------- Íconos por categoría ---------- */
  const ICONS = {
    figuras: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6" r="3"/><path d="M8 21v-3l-2-5 6-3 6 3-2 5v3"/><path d="M5 21h14"/></svg>',
    manga: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/></svg>',
    llaveros: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="5"/><path d="M11.5 11.5 20 20"/><path d="m17 17 2-2"/><path d="m15 19 2-2"/></svg>',
    posters: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="m4 16 5-5 4 4 3-3 4 4"/><circle cx="15" cy="8" r="1.5"/></svg>',
    accesorios: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/></svg>',
    peluches: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7"/><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="9.5" cy="12" r=".6"/><circle cx="14.5" cy="12" r=".6"/><path d="M10.5 15.5a2 2 0 0 0 3 0"/></svg>',
    hogar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h12v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M16 10h2a3 3 0 0 1 0 6h-2"/><path d="M8 2v3"/><path d="M12 2v3"/></svg>',
    ropa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 2H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>'
  };
  const TAGS = {
    new: '<span class="tag tag-new">NUEVO</span>',
    hot: '<span class="tag tag-hot">POPULAR</span>',
    combo: '<span class="tag tag-combo">COMBO</span>',
    soon: '<span class="tag tag-soon">LLEGA PRONTO</span>'
  };

  const $ = (s, el = document) => el.querySelector(s);
  const money = n => "$" + Math.round(n).toLocaleString("es-CO");
  const cat = id => CATEGORIES.find(c => c.id === id) || { name: "", jp: "" };
  const byId = id => PRODUCTS.find(p => p.id === id);
  const stockOf = p => (p && Number.isFinite(p.stock)) ? p.stock : 1;
  const media = p => p.img ? `<button type="button" class="p-zoom" data-zoom="${p.id}" aria-label="Ver imagen grande de ${p.name}"><img src="${p.img}" alt="${p.name}" loading="lazy"></button>` : (ICONS[p.cat] || ICONS.accesorios);

  /* ---------- Carrito guardado en el navegador ---------- */
  const STORAGE_KEY = "fanzuki_cart_v1";
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { cart = {}; }
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {} };
  // No dejar en el carrito más unidades de las que hay
  Object.keys(cart).forEach(id => { const p = byId(Number(id)); const max = stockOf(p); if (!p || max <= 0) delete cart[id]; else if (cart[id] > max) cart[id] = max; });

  /* ---------- Tarjeta de producto ---------- */
  function card(p, rankPos) {
    const rank = rankPos ? `<span class="rank-num r${rankPos}"><span>${rankPos}</span></span>` : "";
    return `
      <article class="pcard">
        ${rank}
        <div class="p-media">${media(p)}</div>
        <div class="p-tags">${TAGS[p.tag] || ""}</div>
        <span class="p-cat">${cat(p.cat).name}</span>
        <h3 class="p-name">${p.name}</h3>
        <div class="p-price">${priceHTML(p)}</div>
        ${stockOf(p) <= 0 ? `<p class="p-stock">Agotado</p>` : stockOf(p) === 1 ? `<p class="p-stock last">Última unidad</p>` : `<p class="p-stock">Quedan ${stockOf(p)} unidades</p>`}
        <button class="add-btn" data-id="${p.id}" ${stockOf(p) <= 0 ? "disabled" : ""} aria-label="Agregar ${p.name} al carrito">${ICONS.cart}${stockOf(p) <= 0 ? "Agotado" : "Agregar al carrito"}</button>
      </article>`;
  }

  /* ---------- Menú de categorías ---------- */
  const used = CATEGORIES.filter(c => PRODUCTS.some(p => p.cat === c.id));
  $("#catNav").innerHTML = `<a href="#productos" data-cat="all" class="active"><span class="jp">すべて</span><span class="es">Todo</span></a>` +
    used.map(c => `<a href="#productos" data-cat="${c.id}"><span class="jp">${c.jp}</span><span class="es">${c.name}</span></a>`).join("");
  $("#catNav").addEventListener("click", e => {
    const a = e.target.closest("a[data-cat]");
    if (a) setFilter(a.dataset.cat);
  });

  /* ---------- Categorías (cuadrícula) ---------- */
  $("#catGrid").innerHTML = used.map(c => `
    <button class="cat-tile" data-cat="${c.id}">
      <span class="ct-icon">${ICONS[c.id]}</span>
      <span class="ct-text"><span class="jp">${c.jp}</span><span class="es">${c.name}</span></span>
    </button>`).join("");
  $("#catGrid").addEventListener("click", e => {
    const b = e.target.closest(".cat-tile");
    if (!b) return;
    setFilter(b.dataset.cat);
    $("#productos").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- Series (columna "serie" de la hoja; si está vacía se deduce del nombre) ---------- */
  const SERIES_KEYS = [
    ["Dragon Ball", /dragon ?ball|goku|gohan|vegeta|beerus/i],
    ["One Piece", /one piece|luffy|shanks|ace\b|sunny|sombrero de paja/i],
    ["Naruto", /naruto|kakashi|itachi|might guy/i],
    ["Demon Slayer", /demon slayer|tanjiro|nezuko|zenitsu|inosuke|rengoku|obanai/i],
    ["Jujutsu Kaisen", /jujutsu|gojo|sukuna|yuji/i],
    ["BTS", /\bbts\b|bt21/i],
    ["Harry Potter", /harry potter|hogwarts|marcap/i],
    ["Hollow Knight", /hollow|hornet|quirrel/i],
    ["Chainsaw Man", /chainsaw|denji/i],
    ["Berserk", /berserk|guts/i],
    ["Death Note", /death note|ryuk/i],
    ["Pokémon", /pok[eé]mon|pikachu/i],
    ["Nintendo", /yoshi|mario/i]
  ];
  PRODUCTS.forEach(p => {
    if (!p.serie) { const m = SERIES_KEYS.find(([, rx]) => rx.test(p.name)); p.serie = m ? m[0] : "Otros"; }
  });
  const inStock = p => stockOf(p) > 0;

  /* ---------- Ranking ---------- */
  const ranked = PRODUCTS.filter(p => p.rank > 0 && inStock(p)).sort((a, b) => a.rank - b.rank).slice(0, 5);
  $("#rankRow").innerHTML = ranked.map((p, i) => card(p, i + 1)).join("");
  if (!ranked.length) $("#ranking").hidden = true;

  /* ---------- Filtros, orden y búsqueda ---------- */
  const state = { cat: "all", sort: "default", q: "", serie: "all" };
  $("#tabs").innerHTML = `<button class="tab" data-cat="all" aria-pressed="true">Todo</button>` +
    used.map(c => `<button class="tab" data-cat="${c.id}" aria-pressed="false">${c.name}</button>`).join("");
  $("#tabs").addEventListener("click", e => {
    const t = e.target.closest(".tab");
    if (t) setFilter(t.dataset.cat);
  });
  $("#sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderProducts(); });
  function renderSeries() {
    const base = state.cat === "all" ? PRODUCTS : PRODUCTS.filter(p => p.cat === state.cat);
    const count = {};
    base.forEach(p => { count[p.serie] = (count[p.serie] || 0) + 1; });
    const names = Object.keys(count).sort((a, b) => (a === "Otros") - (b === "Otros") || count[b] - count[a] || a.localeCompare(b));
    if (state.serie !== "all" && !count[state.serie]) state.serie = "all";
    $("#series").hidden = names.length < 2;
    $("#series").innerHTML = `<span class="series-label">Serie</span><button class="chip" data-serie="all" aria-pressed="${state.serie === "all"}">Todas</button>` +
      names.map(n => `<button class="chip" data-serie="${n}" aria-pressed="${state.serie === n}">${n} <span>${count[n]}</span></button>`).join("");
  }
  $("#series").addEventListener("click", e => {
    const c = e.target.closest(".chip");
    if (!c) return;
    state.serie = c.dataset.serie; renderSeries(); renderProducts();
  });

  const normalize = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  $("#searchForm").addEventListener("submit", e => {
    e.preventDefault();
    state.q = $("#searchInput").value.trim();
    state.cat = "all";
    syncFilterUI();
    renderProducts();
    $("#productos").scrollIntoView({ behavior: "smooth" });
  });
  $("#searchInput").addEventListener("input", e => {
    if (!e.target.value.trim() && state.q) { state.q = ""; renderProducts(); }
  });

  function setFilter(c) {
    state.cat = c; state.q = ""; $("#searchInput").value = "";
    syncFilterUI(); renderSeries(); renderProducts();
  }
  function syncFilterUI() {
    document.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-pressed", String(t.dataset.cat === state.cat)));
    document.querySelectorAll("#catNav a").forEach(a => a.classList.toggle("active", a.dataset.cat === state.cat));
  }

  function renderProducts() {
    let list = PRODUCTS.slice();
    if (state.cat !== "all") list = list.filter(p => p.cat === state.cat);
    if (state.serie !== "all") list = list.filter(p => p.serie === state.serie);
    if (state.q) {
      const q = normalize(state.q);
      list = list.filter(p => normalize(p.name + " " + cat(p.cat).name + " " + p.serie).includes(q));
    }
    if (state.sort === "low") list.sort((a, b) => a.price - b.price);
    if (state.sort === "high") list.sort((a, b) => b.price - a.price);
    if (state.sort === "new") list.sort((a, b) => (b.tag === "new") - (a.tag === "new"));
    list.sort((a, b) => inStock(b) - inStock(a)); // agotados al final (orden estable)
    $("#productGrid").innerHTML = list.map(p => card(p)).join("");
    $("#noResults").hidden = list.length > 0;
    const label = state.q ? `Resultados para "${state.q}"` : [state.cat === "all" ? "Todos los productos" : cat(state.cat).name, state.serie !== "all" ? state.serie : ""].filter(Boolean).join(" · ");
    $("#resultInfo").textContent = `${label} · ${list.length} ${list.length === 1 ? "producto" : "productos"}`;
  }

  /* ---------- Estadísticas (GoatCounter) ---------- */
  const slug = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function track(path, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title: title || path, event: true }); } catch (_) {}
  }

  /* ---------- Agregar al carrito ---------- */
  document.addEventListener("click", e => {
    const btn = e.target.closest(".add-btn");
    if (!btn) return;
    const id = Number(btn.dataset.id), max = stockOf(byId(id));
    if ((cart[id] || 0) >= max) {
      toast(max === 1 ? "Ya tienes en el carrito la única unidad disponible" : `Solo hay ${max} unidades disponibles`);
      return;
    }
    cart[id] = (cart[id] || 0) + 1;
    save(); renderCart();
    btn.classList.add("added");
    btn.innerHTML = ICONS.check + "Agregado";
    setTimeout(() => { btn.classList.remove("added"); btn.innerHTML = ICONS.cart + "Agregar al carrito"; }, 1200);
    toast(`${byId(id).name} agregado al carrito`);
    track("carrito-agregar/" + slug(byId(id).name), "Agregado al carrito: " + byId(id).name);
    const c = $("#cartCount"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  });

  /* ---------- Panel del carrito ---------- */
  const drawer = $("#drawer"), overlay = $("#overlay");
  function openCart() { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); overlay.hidden = false; document.body.style.overflow = "hidden"; $("#cartClose").focus(); }
  function closeCart() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); overlay.hidden = true; document.body.style.overflow = ""; $("#cartOpen").focus(); }
  $("#cartOpen").addEventListener("click", () => { openCart(); track("carrito-abrir", "Abrió el carrito"); });
  $("#cartClose").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  drawer.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

  const items = () => Object.entries(cart).map(([id, qty]) => ({ p: byId(Number(id)), qty })).filter(x => x.p && x.qty > 0);
  const total = () => items().reduce((s, x) => s + x.p.price * x.qty, 0);

  function renderCart() {
    const list = items();
    $("#cartCount").textContent = list.reduce((s, x) => s + x.qty, 0);
    $("#cartEmpty").hidden = list.length > 0;
    $("#checkout").hidden = list.length === 0;
    $("#cartTotal").textContent = money(total());
    $("#soonNote").hidden = !list.some(x => x.p.tag === "soon");
    const free = Number(STORE_CONFIG.freeShipping) || 0, sub = total();
    $("#shipMeter").hidden = !free;
    if (free) {
      const ok = sub >= free;
      $("#shipMsg").innerHTML = ok ? "<b>Tu pedido tiene envío gratis</b>" : `Te faltan <b>${money(free - sub)}</b> para el envío gratis`;
      $("#shipFill").style.width = Math.min(100, sub / free * 100) + "%";
      $("#shipMeter").classList.toggle("done", ok);
      $("#shipVal").textContent = ok ? "Gratis" : "Se confirma por WhatsApp";
      $("#shipRow").classList.toggle("free", ok);
      $("#payNote").hidden = ok;
    }
    $("#cartList").innerHTML = list.map(({ p, qty }) => `
      <li class="cart-item">
        <span class="ci-thumb">${media(p)}</span>
        <div><p class="ci-name">${p.name}</p><p class="ci-price">${money(p.price)}${p.oldPrice ? ` <s class="p-old">${money(p.oldPrice)}</s>` : ""}</p>${qty >= stockOf(p) ? `<p class="ci-max">${stockOf(p) === 1 ? "Única unidad disponible" : "Máximo disponible"}</p>` : ""}</div>
        <div class="qty">
          <button data-act="minus" data-id="${p.id}" aria-label="Quitar uno">−</button>
          <span>${qty}</span>
          <button data-act="plus" data-id="${p.id}" aria-label="Agregar uno" ${qty >= stockOf(p) ? "disabled" : ""}>+</button>
        </div>
      </li>`).join("");
  }
  $("#cartList").addEventListener("click", e => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const id = Number(b.dataset.id);
    cart[id] = Math.min(stockOf(byId(id)), (cart[id] || 0) + (b.dataset.act === "plus" ? 1 : -1));
    if (cart[id] <= 0) delete cart[id];
    save(); renderCart();
  });

  /* ---------- Pedido por WhatsApp ---------- */
  const waLink = text => `https://wa.me/${STORE_CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const REQ = { nombre: "nombre", cedula: "cédula", celular: "celular", departamento: "departamento", ciudad: "ciudad", direccion: "dirección", barrio: "barrio" };
  $("#checkout").addEventListener("input", e => { if (e.target.name) e.target.removeAttribute("aria-invalid"); });
  $("#checkout").addEventListener("change", e => { if (e.target.name) e.target.removeAttribute("aria-invalid"); });
  $("#checkout").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, d = Object.fromEntries(new FormData(f));
    Object.keys(d).forEach(k => { if (typeof d[k] === "string") d[k] = d[k].trim(); });
    const bad = [];
    Object.keys(REQ).forEach(k => { if (!d[k]) bad.push(k); });
    const cel = (d.celular || "").replace(/\D/g, "").replace(/^57(?=3\d{9}$)/, "");
    if (d.celular && !/^3\d{9}$/.test(cel)) bad.push("celular");
    const ced = (d.cedula || "").replace(/\D/g, "");
    if (d.cedula && !/^\d{6,10}$/.test(ced)) bad.push("cedula");
    f.querySelectorAll("[aria-invalid]").forEach(x => x.removeAttribute("aria-invalid"));
    if (bad.length) {
      const uniq = [...new Set(bad)];
      uniq.forEach(k => f.querySelector(`[name="${k}"]`).setAttribute("aria-invalid", "true"));
      const empty = uniq.filter(k => !d[k]).map(k => REQ[k]);
      const msgs = [];
      if (empty.length) msgs.push("Falta: " + empty.join(", ") + ".");
      if (d.celular && uniq.includes("celular")) msgs.push("El celular debe tener 10 dígitos y empezar por 3.");
      if (d.cedula && uniq.includes("cedula")) msgs.push("La cédula debe tener entre 6 y 10 números.");
      $("#formError").textContent = msgs.join(" ");
      f.querySelector(`[name="${uniq[0]}"]`).focus();
      return;
    }
    $("#formError").textContent = "";
    const lines = items().map(({ p, qty }) => `• ${qty} x ${p.name} = ${money(p.price * qty)}${p.oldPrice ? ` (con ${p.off}% de descuento)` : ""}${p.tag === "soon" ? " (llega pronto: quiero apartarlo)" : ""}`);
    const msg =
      `Hola ${STORE_CONFIG.name}, quiero hacer este pedido:\n\n` + lines.join("\n") +
      `\n\nSubtotal: ${money(total())}\nEnvío: ${(STORE_CONFIG.freeShipping && total() >= STORE_CONFIG.freeShipping) ? "Gratis (compra desde " + money(STORE_CONFIG.freeShipping) + ")" : "por confirmar"}\n\n` +
      `*Datos de envío*\nNombre: ${d.nombre}\nCédula: ${ced}\nCelular: ${cel}\nDepartamento: ${d.departamento}\nCiudad: ${d.ciudad}\nDirección: ${d.direccion}\nBarrio: ${d.barrio}` +
      (d.indicaciones ? `\nIndicaciones: ${d.indicaciones}` : "") +
      `\n\nPago: ${d.pago || "Contraentrega"}` + (d.notas ? `\nNotas: ${d.notas}` : "");
    track("pedido-whatsapp", "Pedido enviado por WhatsApp (" + money(total()) + ")");
    window.open(waLink(msg), "_blank", "noopener");
  });
  document.querySelectorAll(".js-wa-general").forEach(a => {
    a.href = waLink(`Hola ${STORE_CONFIG.name}, quiero información sobre sus productos.`);
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", () => track("whatsapp-contacto", "Clic en WhatsApp (contacto)"));
  });

  /* ---------- Varios ---------- */
  let toastTimer;
  function toast(text) {
    const t = $("#toast"); t.textContent = text; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
  }
  $("#igLink").href = STORE_CONFIG.instagram;
  $("#ttLink").href = STORE_CONFIG.tiktok;
  $("#fbLink").href = STORE_CONFIG.facebook;
  $("#mpLink").href = STORE_CONFIG.marketplace;
  $("#mpLink2").href = STORE_CONFIG.marketplace;
  $("#year").textContent = new Date().getFullYear();


  /* ---------- Imagen grande (modal) ---------- */
  let lbId = null, lbLast = null;
  const lbOpen = (id, from) => {
    const p = byId(id); if (!p || !p.img) return;
    lbId = id; lbLast = from;
    $("#lbImg").src = p.img; $("#lbImg").alt = p.name;
    $("#lbName").textContent = p.name; $("#lbPrice").innerHTML = priceHTML(p);
    const out = stockOf(p) <= 0;
    $("#lbAdd").disabled = out; $("#lbAdd").textContent = out ? "Agotado" : "Agregar al carrito";
    $("#lightbox").hidden = false; document.body.style.overflow = "hidden"; $("#lbClose").focus();
  };
  const lbClose = () => { $("#lightbox").hidden = true; document.body.style.overflow = ""; if (lbLast) lbLast.focus(); };
  document.addEventListener("click", e => { const z = e.target.closest("[data-zoom]"); if (z) { lbOpen(Number(z.dataset.zoom), z); const p = byId(Number(z.dataset.zoom)); if (p) track("ver-foto/" + slug(p.name), "Vio la foto: " + p.name); } });
  $("#lbClose").addEventListener("click", lbClose);
  $("#lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") lbClose(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#lightbox").hidden) lbClose(); });
  $("#lbAdd").addEventListener("click", () => { const b = document.querySelector(`.add-btn[data-id="${lbId}"]`); lbClose(); if (b) b.click(); });
  renderSeries();
  renderProducts();
  renderCart();

  /* ---------- Datos para Google (productos) ---------- */
  try {
    const base = "https://fanzuki.store/";
    const avail = p => stockOf(p) <= 0 ? "https://schema.org/OutOfStock" : p.tag === "soon" ? "https://schema.org/PreOrder" : "https://schema.org/InStock";
    const ld = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Productos de Fanzuki",
      "itemListElement": PRODUCTS.map((p, i) => ({
        "@type": "ListItem",
        "position": i + 1,
        "item": {
          "@type": "Product",
          "name": p.name,
          "description": p.desc || `${p.name}. ${cat(p.cat).name} de anime en Fanzuki, tienda en Pasto con envíos a toda Colombia y pago contraentrega.`,
          "sku": "FZ-" + p.id,
          "image": p.img ? base + p.img : undefined,
          "category": cat(p.cat).name,
          "offers": {
            "@type": "Offer",
            "price": String(p.price),
            "priceCurrency": "COP",
            "availability": avail(p),
            "url": base + "#productos",
            "seller": { "@id": base + "#store" },
            "hasMerchantReturnPolicy": { "@id": base + "#devoluciones" }
          }
        }
      }))
    };
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  } catch (e) {}
}

  /* ---------- Catálogo desde Google Sheets ----------
     Si STORE_CONFIG.sheetCsv tiene el enlace CSV publicado, los productos
     se leen de la hoja. Si falla o tarda, se usan los de products.js. */
(function () {
  "use strict";
  const gc = typeof STORE_CONFIG !== "undefined" && STORE_CONFIG.goatcounter;
  if (gc) {
    const sc = document.createElement("script");
    sc.async = true; sc.src = "https://gc.zgo.at/count.js";
    sc.dataset.goatcounter = `https://${gc}.goatcounter.com/count`;
    document.head.appendChild(sc);
  }
  const url = (typeof STORE_CONFIG !== "undefined" && STORE_CONFIG.sheetCsv) || "";
  let started = false;
  const go = () => { if (started) return; started = true; fzStart(); };
  if (!url) return go();

  function parseCSV(text) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else if (c !== "\r") f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  const norm = s => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const num = s => { const n = parseInt(String(s || "").replace(/[^0-9]/g, ""), 10); return Number.isFinite(n) ? n : 0; };
  const TAGMAP = { nuevo: "new", new: "new", popular: "hot", hot: "hot", combo: "combo", pronto: "soon", "llega pronto": "soon", soon: "soon" };
  const catId = v => {
    const n = norm(v);
    const c = CATEGORIES.find(c => c.id === n || norm(c.name) === n);
    return c ? c.id : (n || "accesorios");
  };
  const imgPath = v => {
    v = String(v || "").trim();
    if (!v) return "";
    return /^(https?:)?\/\//.test(v) || v.includes("/") ? v : "assets/productos/" + v;
  };

  function build(text) {
    const rows = parseCSV(text).filter(r => r.some(x => String(x).trim() !== ""));
    if (rows.length < 2) return null;
    const head = rows[0].map(norm);
    const col = name => head.indexOf(name);
    const C = { id: col("id"), nombre: col("nombre"), cat: col("categoria"), precio: col("precio"), stock: col("stock"),
      tag: col("etiqueta"), rank: col("destacado"), img: col("imagen"), vis: col("visible"), desc: col("descripcion"), off: col("descuento"), serie: col("serie") };
    if (C.nombre < 0 || C.precio < 0) return null;
    const get = (r, i) => i >= 0 ? (r[i] || "") : "";
    const list = [];
    rows.slice(1).forEach((r, i) => {
      const name = get(r, C.nombre).trim();
      if (!name) return;
      const vis = norm(get(r, C.vis));
      if (vis === "no" || vis === "false" || vis === "0") return;
      const st = get(r, C.stock).trim();
      list.push({
        id: num(get(r, C.id)) || 1000 + i,
        name,
        cat: catId(get(r, C.cat)),
        price: num(get(r, C.precio)),
        img: imgPath(get(r, C.img)),
        tag: TAGMAP[norm(get(r, C.tag))] || "",
        rank: num(get(r, C.rank)),
        stock: st === "" ? 1 : num(st),
        desc: get(r, C.desc).trim(),
        off: num(get(r, C.off)),
        serie: get(r, C.serie).trim()
      });
    });
    return list.length ? list : null;
  }

  const timer = setTimeout(go, 6000);
  fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(text => {
      if (started) return;
      const list = build(text);
      if (list) { PRODUCTS.length = 0; list.forEach(p => PRODUCTS.push(p)); }
    })
    .catch(() => {})
    .finally(() => { clearTimeout(timer); go(); });
})();
