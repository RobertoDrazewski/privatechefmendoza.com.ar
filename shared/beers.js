// Cervezas artesanales opcionales. La lista la carga el chef en el panel (Insumos → Cervezas) con lo que consiga:
// cada cerveza tiene nombre, cervecería, estilo, una nota, el logo (opcional), el costo y el precio de venta.
export const BEER_MAX = 12; // botellas por cerveza
export const BEER_TOTAL_MAX = 24; // botellas por reserva

/** Cervezas pedidas con su nombre, costo y precio de venta (para el panel y el pedido al proveedor). */
export function beerOrder(sel, beers = []) {
  return beers
    .filter((b) => (sel.beers?.[b.id] || 0) > 0)
    .map((b) => {
      const qty = sel.beers[b.id];
      return { id: b.id, qty, name: `${b.name}${b.brand ? ` · ${b.brand}` : ''}`, cost: (b.cost || 0) * qty, price: (b.price || 0) * qty };
    });
}
