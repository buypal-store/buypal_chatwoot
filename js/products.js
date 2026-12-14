// Imágenes personalizadas por SKU (sobrescriben la automática "imagenes/SKU.jpeg")
const IMAGENES_MANUALES = {
  "FOCO IMOU - 5MP": "imagenes/foco-imou-5mp.jpeg",
  "RANGER 2 PRO - 5MP": "imagenes/ranger-2-pro-5mp.jpeg",
  "RANGER 2 PRO - 4K": "imagenes/ranger-2-pro-4k.jpeg",
  "CRUISER PANO Z - 13MP": "imagenes/cruiser-pano-z-13mp.jpeg",
  "CRUISER Z - 5MP": "imagenes/cruiser-z-5mp.jpeg",
  "RANGER MINI - 5MP": "imagenes/ranger-mini-5mp.jpeg",
  "RANGER DUAL LENS - 5MP": "imagenes/ranger-dual-lens-5mp.jpeg",
  "AURORA TITAN PRO - 6MP": "imagenes/aurora-titan-pro-6mp.jpeg",
  "CRUISER DUAL - 5MP": "imagenes/cruiser-dual-5mp.jpeg",
  "FOCO IMOU - 5MP": "imagenes/foco-imou-5mp.jpeg",
  "CRUISER CHIP - AOV PT": "imagenes/cruiser-chip-aov-pt.jpeg",
  "CRUISER TRIPLE - 5MP": "imagenes/cruiser-triple-5mp.jpeg",


  
};

// === Catálogo Strenko — se alimenta solo desde el Google Sheet ===
const CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR_TGbgo-sVm6R7EMGGVAkrztMQ6RxtqAb-9YYJj5lTBlNMG-SU9lseA9a7bT_d8sWTvo0-fXV4xlUH/pub?gid=642137454&single=true&output=csv";

const RUBRO_TIENDA = "BUYPAL";   // esta es la tienda de este repo

// A=SKU  B=Nombre  C=Categoria  D=Precio  E=Stock  F=Linea/Rubro
const COL = { sku: 0, nombre: 1, categoria: 2, precio: 3, stock: 4, rubro: 5 };

// Los productos se pintan con innerHTML (también dentro de alt="…"): sin < > y con la comilla doble como signo de
// pulgada (″, se ve igual), para que un texto de la hoja no pueda meter código en la página (03/11/2026).
const sinHtml = s => String(s).replace(/[<>]/g, '').replace(/"/g, '″');

async function cargarProductos() {
  try {
    const csv   = await (await fetch(CSV_URL)).text();
    const filas = parseCSV(csv);
    const datos = filas.slice(1);
    // Regalos de la campaña de Navidad: se leen aparte porque en el Sheet son de otra línea o sin línea (Wendy 14/12/2026).
    window.regalosData = datos
      .filter(f => ["CHOCOLATE-TAZA", "REGALO-PANETON", "BODY-BEBE"].includes((f[COL.sku] || "").trim()))
      .map(f => ({ sku: f[COL.sku].trim(), nombre: sinHtml((f[COL.nombre] || "").trim()), stock: Number(f[COL.stock]) || 0 }));

    window.productosData = datos
      .filter(f => f[COL.sku]?.trim())
      .map(f => ({
        sku:       sinHtml(f[COL.sku].trim()),
        nombre:    sinHtml((f[COL.nombre]    || "").trim()),
        categoria: sinHtml((f[COL.categoria] || "").trim()),
        precio:    Number(f[COL.precio]) || 0,
        stock:     Number(f[COL.stock]) || 0,
        rubro:     (f[COL.rubro]     || "").trim(),
        imagen:    `imagenes/${f[COL.sku].trim()}.jpeg`,
      }))
      .filter(p =>
          p.rubro.toUpperCase() === RUBRO_TIENDA &&
          p.nombre
        )

        // 🔁 Acá se reemplazan las imágenes si el SKU está en IMAGENES_MANUALES
    window.productosData.forEach(prod => {
      if (IMAGENES_MANUALES[prod.sku]) {
        prod.imagen = IMAGENES_MANUALES[prod.sku];
      }
    });

    window.stockLeidoEn = Date.now();   // refrescarStock() (app.js) vuelve a leer el stock pasados 2 minutos

    // ← LA CLAVE: re-inyecta los productos custom y VUELVE a pintar la grilla
    if (typeof cargarProductosCustom === "function") cargarProductosCustom();
    if (typeof renderGrid === "function") renderGrid();
  } catch (e) {
    console.error("No se pudo cargar el catálogo:", e);
  }
}

// Parser CSV que respeta comas y saltos de línea dentro de comillas
function parseCSV(texto) {
  const filas = []; let campo = "", fila = [], comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else {
      if (c === '"') comillas = true;
      else if (c === ",")  { fila.push(campo); campo = ""; }
      else if (c === "\n") { fila.push(campo); filas.push(fila); fila = []; campo = ""; }
      else if (c !== "\r") campo += c;
    }
  }
  if (campo !== "" || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

// Inicia vacío para que init() de app.js no falle mientras llega el Sheet
window.productosData = window.productosData || [];
cargarProductos();
