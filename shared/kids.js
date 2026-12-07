// Menú infantil: platos simples y bien cocidos. Cada uno: nombre y descripción [es, en, it].
export const KIDS_KEYS = ['burger', 'strips', 'veg', 'milanesa'];

// Ingredientes por plato infantil [clave, cantidad por plato]. Los precios se cargan en Insumos.
export const KIDS_ING = {
  burger: [['carne_picada', 130], ['pan_brioche', 2], ['mozzarella', 20], ['tomate', 30], ['lechuga', 10], ['tomate_triturado', 40], ['azucar', 3], ['vinagre_vino', 3]],
  strips: [['pechuga', 140], ['huevo', 0.5], ['pan_rallado', 30], ['harina', 10], ['aceite_oliva', 15], ['tomate_triturado', 40], ['azucar', 3], ['vinagre_vino', 3]],
  veg: [['zanahoria', 60], ['pepino', 60], ['tomate_cherry', 50], ['manzana', 50], ['pera', 40], ['frutillas', 40], ['miel', 5]],
  milanesa: [['peceto', 130], ['huevo', 0.5], ['pan_rallado', 30], ['aceite_oliva', 15], ['tomate_triturado', 60], ['jamon_cocido', 20], ['mozzarella', 40], ['papa', 160], ['manteca', 10], ['leche', 30]],
};

export const KIDS_DISHES = [
  { key: 'burger', icon: 'grill', file: 'kids-mini-hamburguesas',
    n: ['Mini hamburguesas', 'Mini burgers', 'Mini hamburger'],
    d: ['Carne vacuna premium, bien cocida, en pan brioche tostado.',
      'Premium beef, well done, in a toasted brioche bun.',
      'Manzo di prima qualità, ben cotto, in un panino brioche tostato.'] },
  { key: 'strips', icon: 'flame', file: 'kids-chicken-strips',
    n: ['Tiras de pollo apanadas', 'Chicken strips', 'Strisce di pollo impanate'],
    d: ['Pechuga de pollo apanada en bastones, tierna por dentro y crocante por fuera, con ketchup.',
      'Breaded chicken breast strips, tender inside and crisp outside, with ketchup.',
      'Petto di pollo impanato a bastoncini, tenero dentro e croccante fuori, con ketchup.'] },
  { key: 'veg', icon: 'leaf', file: 'kids-ensalada-y-frutas',
    n: ['Bastones de verdura y frutas', 'Veggie sticks and fruit salad', 'Bastoncini di verdure e frutta'],
    d: ['Bastones de zanahoria y pepino con tomates cherry, y una pequeña ensalada de frutas casera.',
      'Carrot and cucumber sticks with cherry tomatoes, and a small homemade fruit salad.',
      'Bastoncini di carota e cetriolo con pomodorini, e una piccola macedonia fatta in casa.'] },
  { key: 'milanesa', icon: 'hat', file: 'kids-milanesa-napolitana',
    n: ['Milanesa napolitana con puré', 'Milanesa napolitana with mash', 'Milanesa napoletana con purè'],
    d: ['Milanesa de peceto con salsa de tomate, jamón y queso gratinado, acompañada de puré de papa.',
      'Topside milanesa with tomato sauce, ham and melted cheese, served with mashed potato.',
      'Milanesa di magatello con salsa di pomodoro, prosciutto e formaggio gratinato, con purè di patate.'] },
];
