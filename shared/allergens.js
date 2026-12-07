// Las 14 alergias de declaración obligatoria (normativa del Reino Unido y la UE). [es, en, it]
export const ALLERGENS = [
  { key: 'celery', n: ['Apio', 'Celery', 'Sedano'] },
  { key: 'gluten', n: ['Cereales con gluten (trigo, centeno, cebada, avena)', 'Cereals containing gluten (wheat, rye, barley, oats)', 'Cereali contenenti glutine (grano, segale, orzo, avena)'] },
  { key: 'crustaceans', n: ['Crustáceos', 'Crustaceans', 'Crostacei'] },
  { key: 'eggs', n: ['Huevos', 'Eggs', 'Uova'] },
  { key: 'fish', n: ['Pescado', 'Fish', 'Pesce'] },
  { key: 'lupin', n: ['Altramuz (lupino)', 'Lupin', 'Lupino'] },
  { key: 'milk', n: ['Leche y lácteos', 'Milk', 'Latte e latticini'] },
  { key: 'molluscs', n: ['Moluscos', 'Molluscs', 'Molluschi'] },
  { key: 'mustard', n: ['Mostaza', 'Mustard', 'Senape'] },
  { key: 'nuts', n: ['Frutos secos (almendras, nueces, avellanas, pistachos)', 'Tree nuts (almonds, walnuts, hazelnuts, pistachios)', 'Frutta a guscio (mandorle, noci, nocciole, pistacchi)'] },
  { key: 'peanuts', n: ['Maní', 'Peanuts', 'Arachidi'] },
  { key: 'sesame', n: ['Sésamo', 'Sesame', 'Sesamo'] },
  { key: 'soya', n: ['Soja', 'Soya', 'Soia'] },
  { key: 'sulphites', n: ['Dióxido de azufre y sulfitos', 'Sulphur dioxide and sulphites', 'Anidride solforosa e solfiti'] },
];
export const ALLERGEN_KEYS = ALLERGENS.map((a) => a.key);
