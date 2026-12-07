// Precio de compra de referencia: pesos por kg (ingredientes en g), por litro (en ml) o por unidad (en «u»).
// VALORES DE EJEMPLO: se reemplazan en el panel (Insumos) con los precios reales de cada proveedor.
export const DEFAULT_PRICES = {
  tomate: 3200, tomate_cherry: 6500, durazno: 4500, pepino: 2800, albahaca: 25000, rucula: 9000, menta: 22000, limon: 400,
  melon: 3000, choclo: 900, zucchini: 2800, berenjena: 3500, cebolla: 1500, ajo: 12000, romero: 20000, perejil: 12000,
  papa: 1600, papines: 3200, chauchas: 6500, zapallo: 1800, hongos: 14000, pera: 4000, manzana: 3000, manzana_verde: 4500,
  batata: 2200, coliflor: 3500, naranja: 500, puerro: 4500, remolacha: 2500, zanahoria: 1500, cilantro: 14000,
  esparragos: 16000, habas: 7000, rabanitos: 6000, arvejas: 7500, eneldo: 22000, salvia: 24000, tomillo: 24000,
  frutillas: 9000, cerezas: 18000, frutos_rojos: 28000, lechuga: 4000, cebollin: 20000, jengibre: 9000,
  lomo: 24000, bife_chorizo: 17000, bife_ancho: 18000, panceta: 13000, jamon_crudo: 36000, carre_cordero: 26000,
  asado_tira: 12000, vacio: 14000, entrana: 15000, ojo_bife: 20000, matambre: 12000, bondiola: 10500, pollo: 5200,
  chorizo: 1800, morcilla: 1500, molleja: 26000, chinchulin: 9000, cuadril: 14000,
  langostinos: 28000, trucha: 17000, trucha_ahumada: 32000, salmon: 28000, salmon_ahumado: 42000,
  burrata: 22000, mozzarella: 11000, parmesano: 30000, queso_cabra: 26000, queso_azul: 24000, gruyere: 36000,
  gorgonzola: 26000, provoleta: 4500, manteca: 11000, huevo: 330, crema_leche: 6500, mascarpone: 17000, leche: 1500,
  queso_crema: 9000, helado_crema: 8000, dulce_de_leche: 6000,
  aceite_oliva: 14000, vinagre_vino: 3500, vinagre_balsamico: 9000, alcaparras: 22000, pinones: 90000, pan_rustico: 6500,
  arroz_risotto: 5500, caldo_vegetal: 4000, caldo_carne: 4500, vino_blanco: 5500, vino_tinto: 7000, tomate_triturado: 3000,
  crema_coco: 9000, leche_coco: 7500, almendras: 26000, nueces: 24000, azucar_mascabo: 4500, azucar: 1800,
  chocolate_amargo: 24000, vainillas: 9000, cafe: 3000, cacao: 16000, miel: 9000, harina: 1500, avena: 3500,
  aceite_coco: 16000, canela: 20000, hojaldre: 8500, garbanzos: 3500, curry: 25000, arroz_basmati: 5500, lentejas: 3500,
  mostaza: 6000, pan_rallado: 3500, galletitas: 7500, gelatina: 30000, pasta_larga: 4000, oregano: 18000, aji: 24000,
  carbon: 1400, vainilla: 60000,
};

// Vinos: costo de compra y precio de venta por botella, y la etiqueta concreta que se pide al proveedor.
// Etiquetas reales y precio de góndola de referencia por botella (Jumbo Argentina, dic. 2026). El costo es una
// estimación (75 %) hasta tener la lista de Mauro: se reemplazan en el panel (Insumos → Vinos).
export const DEFAULT_WINE_PRICES = {
  espumante: { label: 'Salentein Brut Nature', cost: 14400, price: 19200, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/927963/12411128004.jpg' },
  sauvignon: { label: 'Salentein Reserve Sauvignon Blanc', cost: 12500, price: 16650, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/789338/Vino-Salentein-Reserve-Sauvignon-Blanc-1-985766.jpg' },
  chardonnay: { label: 'Salentein Reserve Chardonnay', cost: 12700, price: 16900, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/789337/Vino-Salentein-Reserve-Chardonnay-1-985765.jpg' },
  rosado: { label: 'Alamos Malbec Rosé', cost: 8900, price: 11850, img: '' },
  pinot: { label: 'Salentein Reserve Pinot Noir', cost: 13050, price: 17400, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/789332/Vino-Salentein-Reserve-Pinot-Noir-1-985760.jpg' },
  bonarda: { label: 'Alamos Bonarda', cost: 8900, price: 11850, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/928628/Vino-Alamos-Bonarda-750ml-1-1064912.jpg' },
  cabfranc: { label: 'Salentein Reserve Cabernet Franc', cost: 13050, price: 17400, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/789334/Vino-Salentein-Reserve-Cabernet-Franc-1-985762.jpg' },
  malbec: { label: 'Luigi Bosca Reserva Malbec', cost: 14300, price: 19050, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/685495/Vino-Tinto-Luigi-Bosca-Reserva-Malbec-750-Cc-1-248025.jpg' },
  malbec_altura: { label: 'D.V. Catena Malbec-Malbec', cost: 22800, price: 30350, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/836614/Vino-Tinto-D-v-Catena-Malbec-Malbec-750-Cc-1-248949.jpg' },
  tardio: { label: 'Santa Julia Tardío (500 ml)', cost: 6750, price: 9000, img: 'https://jumboargentina.vteximg.com.br/arquivos/ids/691269/Vino-Blanco-Santa-Julia-Tard-o-500-Cc-1-13591.jpg' },
};

const DEFAULT_SUPPLIERS = [
  { id: 'mauro-vinos', name: 'Mauro (vinos y bebidas)', cats: ['b'], phone: '', address: '', notes: 'Consigue cualquier vino de Mendoza.' },
];

/** Costos vigentes: los del panel sobre los de fábrica. */
export const mergeCosts = (saved) => ({
  prices: { ...DEFAULT_PRICES, ...(saved?.prices || {}) },
  kcal: { ...(saved?.kcal || {}) },
  suppliers: saved?.suppliers || DEFAULT_SUPPLIERS,
  wines: Object.fromEntries(Object.entries(DEFAULT_WINE_PRICES).map(([id, d]) => [id, { label: '', img: '', ...d, ...(saved?.wines?.[id] || {}) }])),
});

/** Costo de una cantidad: g y ml se pagan por kg y por litro; las unidades, por unidad. */
export const lineCost = (unit, qty, price = 0) => (unit === 'u' ? qty * price : (qty / 1000) * price);
