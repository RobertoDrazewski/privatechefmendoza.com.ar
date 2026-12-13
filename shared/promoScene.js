// Opciones de dirección de foto para las promociones. Lo usan el panel (botones) y el servidor (prompt).
// Cada grupo tiene valores con etiqueta en español (label) y descripción en inglés (en) para la IA.
// 'auto' elige uno al azar en cada generación, para que las imágenes no se repitan.
// Los valores con 4.º elemento true (Vendimia, Carrusel, anfiteatro…) solo salen si se eligen a mano.

export const GROUPS = [
  { key: 'season', label: 'Estación', values: [
    ['summer', 'Verano', 'high summer in Mendoza: hot, bright, intense blue sky, light summer clothing on the guests'],
    ['autumn', 'Otoño', 'autumn in Mendoza: golden and red vineyard leaves, soft amber light, light jackets or scarves'],
    ['winter', 'Invierno', 'winter in Mendoza: crisp cold air, snow-capped Andes, warm knitwear and coats, steam rising from the food'],
    ['vendimia', 'Vendimia', 'Vendimia, the grape-harvest season in Mendoza (late February to March): the biggest celebration of the year, ripe grape clusters, golden-green vineyard leaves, festive crowds and decorations in the city, warm dry evenings', true],
    ['spring', 'Primavera', 'spring in Mendoza: fresh green vineyards, blossoming trees, flowers on the table, soft light'],
  ] },
  { key: 'time', label: 'Momento', values: [
    ['morning', 'Mañana', 'morning light, fresh and airy'],
    ['lunch', 'Almuerzo', 'a long lunch under bright midday light'],
    ['golden', 'Atardecer', 'golden hour, warm low sun, long soft shadows'],
    ['postcarrusel', 'Asado de mañana (después del Carrusel)', 'a late-morning feast for a large group after the Vendimia parade (Carrusel): bright morning sun, a long table, an asado already on the fire, guests still in festive harvest-parade spirit, with a hint of decorated floats or grape-cluster decorations in the background', true],
    ['prefiesta', 'Cena antes de la Fiesta', 'an elegant early-evening dinner for tourists arriving for the Vendimia festival, dusk with the first stage lights glowing far away on a hillside, guests dressed up for the night, a sense of anticipation', true],
    ['dinner', 'Cena', 'an evening dinner: deep blue dusk or night sky, warm candles, pendant lamps and string lights, rich shadows'],
  ] },
  { key: 'place', label: 'Lugar', values: [
    ['mansion', 'Cocina de una residencia de lujo', 'inside the spacious open kitchen of a luxurious private residence in Mendoza: marble island, designer pendant lights, a wine wall, large windows, premium appliances'],
    ['dining', 'Salón comedor elegante', 'a formal dining room of an elegant mansion: long wooden table, fine glassware, linen, art on the walls, a fireplace'],
    ['quincho', 'Quincho con parrilla', 'an upscale outdoor quincho of a wealthy client\'s country estate: stone and wood, a large professional open-fire grill (parrilla) with glowing embers, hanging cured meats and copper pots'],
    ['vineyard', 'Terraza en un viñedo', 'a high-end terrace overlooking a vineyard estate with the Andes behind, wrought-iron and teak furniture, a rich table setting'],
    ['pool', 'Pileta de una villa', 'beside the pool of a luxury villa: loungers, olive trees, a long set table, reflections on the water'],
    ['dam', 'Dique Potrerillos', 'on a private deck of a luxury lakeside house at the Potrerillos dam in Mendoza, with the turquoise reservoir and the mountains in the background'],
    ['water', 'Deportes acuáticos en Potrerillos', 'a private lakeside table at the Potrerillos dam in Mendoza with water sports in the background (kayaks, stand-up paddle, a wakeboard boat) and turquoise water'],
    ['lodge', 'Lodge de montaña', 'inside a luxurious mountain lodge with a stone fireplace, timber beams, panoramic windows with snowy Andes'],
    ['amphi', 'Vista al anfiteatro (Fiesta de la Vendimia)', 'a private terrace of a luxury residence with a distant, evocative view of a grand open-air Greek-style amphitheatre carved into a hillside in Mendoza, softly lit, the Fiesta de la Vendimia atmosphere; the amphitheatre is only a blurred, subtle element in the far background', true],
    ['carrusel', 'Carrusel de la Vendimia', 'a private upscale table at a residence overlooking the Carrusel de la Vendimia parade: decorated floats covered in grapes and flowers, harvest queens and crowds softly blurred in the background, confetti and festive colour', true],
    ['garden', 'Jardín de una casona', 'a manicured garden of a wealthy family\'s residence: olive trees, rose bushes, stone paths, a long table with white linen'],
  ] },
  { key: 'dish', label: 'Plato', values: [
    ['pasta', 'Pasta fresca', 'fresh handmade pasta being finished with sauce and shaved cheese'],
    ['grill', 'Asado y carnes', 'premium Argentine beef cuts on the grill, perfectly seared, smoke rising'],
    ['empanadas', 'Empanadas', 'a tray of golden baked empanadas, some cut open to show the filling'],
    ['seafood', 'Mariscos y paella', 'a large paella with prawns and mussels, steam rising'],
    ['risotto', 'Risotto', 'a creamy saffron risotto being plated with precision'],
    ['ribs', 'Costillar a baja temperatura', 'slow-cooked glazed ribs carved and plated with roasted vegetables'],
    ['dessert', 'Postres', 'an elegant plated dessert, a tiramisu or a chocolate dome, finished with a flame or sauce'],
    ['veg', 'Verduras de estación', 'a colourful spread of roasted seasonal vegetables and fresh herbs'],
    ['tasting', 'Menú degustación', 'a refined tasting-menu course plated on fine porcelain, tweezers and sauce painting'],
  ] },
  { key: 'people', label: 'Escena', values: [
    ['guests', 'Chef con invitados', 'the chef cooking or serving while a few well-dressed guests enjoy the table and talk with him; guests look wealthy, relaxed and happy'],
    ['serving', 'Chef atendiendo la mesa', 'the chef presenting a finished dish to the table, guests reacting with delight'],
    ['alone', 'Solo el chef', 'only the chef in the scene, no guests, working with focus and calm confidence; the place and the food tell the story'],
    ['hands', 'Solo manos cocinando', 'an extreme close-up of only the chef\'s hands (tattooed forearms) cooking and plating, no face visible; shallow depth of field, rich textures'],
    ['group', 'Mesa grande', 'a big festive table of ten or more guests with the chef serving'],
  ] },
  { key: 'mood', label: 'Estilo', values: [
    ['elegant', 'Elegante y exclusivo', 'refined, exclusive, high-end editorial look; quiet luxury; professional and precise'],
    ['playful', 'Divertido', 'witty and warm with a touch of humour and personality, still premium and believable'],
    ['intimate', 'Íntimo', 'intimate and romantic, warm low light, close and personal'],
    ['festive', 'De fiesta', 'celebratory and joyful, a lively atmosphere'],
  ] },
];

export const DEFAULTS = Object.fromEntries(GROUPS.map((g) => [g.key, 'auto']));

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const find = (key, id) => GROUPS.find((g) => g.key === key).values.find((v) => v[0] === id);

/** Resuelve 'auto' al azar. Devuelve {season,time,place,dish,people,mood}. */
export function resolve(opts = {}) {
  const out = {};
  for (const g of GROUPS) {
    const id = opts[g.key];
    out[g.key] = id && id !== 'auto' && find(g.key, id) ? id : pick(g.values.filter((v) => !v[3]))[0];
  }
  // Coherencia: en la mañana no hay cena; interiores no dependen de la hora de la misma forma, lo dejamos a la IA.
  return out;
}

/** Texto en inglés con la dirección de arte. `hat` y `patriot` son interruptores. */
export function brief(opts = {}, { hat = true, patriot = false } = {}) {
  const r = resolve(opts);
  const d = (k) => find(k, r[k])[2];
  const hands = r.people === 'hands';
  const lines = [
    `Setting: ${d('place')}.`,
    `Season: ${d('season')}.`,
    `Time of day: ${d('time')}.`,
    `Food: ${d('dish')}.`,
    `Scene: ${d('people')}.`,
    `Style: ${d('mood')}.`,
  ];
  const chef = [];
  if (!hands) {
    chef.push(hat
      ? 'The chef ALWAYS wears a black chef hat of the soft, round, puffy "mushroom" type (a black cap with a full rounded crown), worn straight and snug on his head, exactly like the hat in the reference hat photo and the brand logo. His whole hat and face are fully visible.'
      : 'The chef is bareheaded, bald, no hat.');
    chef.push('His black double-breasted chef jacket is completely plain and clean: NO pins, badges, brooches, cockades, ribbons, flags, patches, embroidery, name tags or emblems of any kind.');
  }
  if (patriot) chef.push(hands ? 'A small blue-and-white Argentine ribbon or flag may appear as a table decoration.' : 'Because this is an Argentine national holiday, he wears a small blue-and-white Argentine cockade (escarapela) on his chest and the table has discreet Argentine flags; no other badges.');
  else chef.push('There are no flags, cockades or national symbols anywhere in the image.');
  return { text: `${lines.join('\n')}\n${chef.join(' ')}`, resolved: r, hands };
}
