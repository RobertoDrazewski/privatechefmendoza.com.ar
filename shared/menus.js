// Cada plato: n = [es, en, it]; i = [[ingrediente, cantidad por persona]] (g, ml o unidades).
const d = (n, i) => ({ n, i });

export const MENUS = {
  // VERANO (21 dic – 20 mar)
  ver: {
    ent: {
      vegano: d(['Gazpacho de tomate y durazno con aceite de albahaca', 'Tomato and peach gazpacho with basil oil', 'Gazpacho di pomodoro e pesca con olio al basilico'],
        [['tomate', 250], ['durazno', 100], ['pepino', 60], ['albahaca', 6], ['aceite_oliva', 20], ['vinagre_vino', 10]]),
      vegetariano: d(['Burrata con tomates asados y pesto de albahaca', 'Burrata with roasted tomatoes and basil pesto', 'Burrata con pomodori arrosto e pesto al basilico'],
        [['burrata', 60], ['tomate_cherry', 120], ['albahaca', 10], ['pinones', 8], ['aceite_oliva', 15], ['pan_rustico', 40]]),
      carne: d(['Carpaccio de lomo con rúcula, parmesano y alcaparras', 'Beef carpaccio with rocket, parmesan and capers', 'Carpaccio di manzo con rucola, parmigiano e capperi'],
        [['lomo', 70], ['rucula', 20], ['parmesano', 15], ['alcaparras', 5], ['limon', 0.3], ['aceite_oliva', 10]]),
      pescado: d(['Langostinos salteados con ensalada de melón y menta', 'Sautéed prawns with melon and mint salad', 'Gamberi saltati con insalata di melone e menta'],
        [['langostinos', 90], ['melon', 100], ['menta', 3], ['limon', 0.3], ['aceite_oliva', 10]]),
    },
    main: {
      vegano: d(['Risotto de choclo y zucchini con aceite de albahaca', 'Sweetcorn and zucchini risotto with basil oil', 'Risotto di mais e zucchine con olio al basilico'],
        [['arroz_risotto', 80], ['choclo', 0.5], ['zucchini', 100], ['caldo_vegetal', 300], ['cebolla', 30], ['vino_blanco', 40], ['aceite_oliva', 20], ['albahaca', 4]]),
      vegetariano: d(['Parmigiana de berenjenas', 'Aubergine parmigiana', 'Parmigiana di melanzane'],
        [['berenjena', 200], ['tomate_triturado', 120], ['mozzarella', 80], ['parmesano', 20], ['albahaca', 5], ['aceite_oliva', 25]]),
      carne: d(['Bife de chorizo sellado con papas rústicas y ensalada de tomate', 'Seared sirloin with rustic potatoes and tomato salad', 'Bife di lombo scottato con patate rustiche e insalata di pomodoro'],
        [['bife_chorizo', 250], ['papa', 200], ['tomate', 100], ['ajo', 5], ['romero', 2], ['aceite_oliva', 20], ['manteca', 15]]),
      pescado: d(['Trucha a la plancha con papines, chauchas y alcaparras', 'Griddled trout with baby potatoes, green beans and capers', 'Trota alla piastra con patatine novelle, fagiolini e capperi'],
        [['trucha', 200], ['papines', 150], ['chauchas', 80], ['limon', 0.3], ['alcaparras', 5], ['aceite_oliva', 20], ['perejil', 4]]),
    },
    pos: {
      vegano: d(['Duraznos asados con crema de coco y almendras', 'Roasted peaches with coconut cream and almonds', 'Pesche arrosto con crema di cocco e mandorle'],
        [['durazno', 150], ['crema_coco', 60], ['almendras', 15], ['azucar_mascabo', 15], ['menta', 2]]),
      lactosa: d(['Mousse de chocolate amargo con frutos rojos', 'Dark chocolate mousse with red berries', 'Mousse di cioccolato fondente con frutti rossi'],
        [['chocolate_amargo', 50], ['huevo', 1], ['azucar', 10], ['frutos_rojos', 50]]),
      gluten: d(['Pavlova de frutas de verano', 'Summer fruit pavlova', "Pavlova ai frutti d'estate"],
        [['huevo', 1], ['azucar', 40], ['durazno', 80], ['frutos_rojos', 60], ['crema_leche', 60]]),
      full: d(['Tiramisú clásico', 'Classic tiramisu', 'Tiramisù classico'],
        [['mascarpone', 80], ['vainillas', 30], ['huevo', 1], ['cafe', 40], ['cacao', 3], ['azucar', 20]]),
    },
  },

  // OTOÑO (21 mar – 20 jun)
  oto: {
    ent: {
      vegano: d(['Crema de zapallo asado con nueces tostadas', 'Roasted pumpkin velouté with toasted walnuts', 'Vellutata di zucca arrosto con noci tostate'],
        [['zapallo', 200], ['cebolla', 30], ['caldo_vegetal', 200], ['nueces', 10], ['aceite_oliva', 15], ['salvia', 1]]),
      vegetariano: d(['Bruschetta de hongos salteados y queso de cabra con miel', 'Sautéed mushroom bruschetta with goat cheese and honey', 'Bruschetta di funghi saltati con formaggio di capra e miele'],
        [['pan_rustico', 50], ['hongos', 100], ['queso_cabra', 40], ['tomillo', 1], ['miel', 5], ['aceite_oliva', 10], ['ajo', 3]]),
      carne: d(['Ensalada tibia de peras, panceta crocante y queso azul', 'Warm pear salad with crispy pancetta and blue cheese', 'Insalata tiepida di pere, pancetta croccante e formaggio blu'],
        [['pera', 100], ['panceta', 30], ['queso_azul', 25], ['nueces', 10], ['rucula', 30], ['aceite_oliva', 10], ['vinagre_balsamico', 10]]),
      pescado: d(['Tartar de trucha ahumada con manzana verde', 'Smoked trout tartare with green apple', 'Tartare di trota affumicata con mela verde'],
        [['trucha_ahumada', 60], ['manzana_verde', 50], ['crema_leche', 20], ['cebollin', 3], ['pan_rustico', 30]]),
    },
    main: {
      vegano: d(['Ñoquis de zapallo con ragú de hongos y Malbec', 'Pumpkin gnocchi with mushroom and Malbec ragù', 'Gnocchi di zucca con ragù di funghi e Malbec'],
        [['zapallo', 150], ['harina', 80], ['hongos', 100], ['cebolla', 30], ['vino_tinto', 40], ['tomillo', 1], ['aceite_oliva', 20]]),
      vegetariano: d(['Risotto de hongos y parmesano', 'Mushroom and parmesan risotto', 'Risotto ai funghi e parmigiano'],
        [['arroz_risotto', 80], ['hongos', 100], ['cebolla', 30], ['caldo_vegetal', 300], ['vino_blanco', 40], ['parmesano', 25], ['manteca', 20], ['perejil', 3]]),
      carne: d(['Medallón de lomo con reducción de Malbec y puré de batata', 'Beef medallion with Malbec reduction and sweet potato purée', 'Medaglione di manzo con riduzione di Malbec e purè di patata dolce'],
        [['lomo', 200], ['vino_tinto', 60], ['batata', 200], ['manteca', 20], ['cebolla', 20], ['tomillo', 1]]),
      pescado: d(['Trucha en manteca de salvia con puré de coliflor y nueces', 'Trout in sage butter with cauliflower purée and walnuts', 'Trota al burro e salvia con purè di cavolfiore e noci'],
        [['trucha', 200], ['coliflor', 200], ['manteca', 25], ['salvia', 2], ['nueces', 10], ['limon', 0.2]]),
    },
    pos: {
      vegano: d(['Manzanas asadas con crumble de nueces', 'Baked apples with walnut crumble', 'Mele al forno con crumble di noci'],
        [['manzana', 150], ['nueces', 20], ['avena', 20], ['azucar_mascabo', 15], ['canela', 1], ['aceite_coco', 10]]),
      lactosa: d(['Peras al vino tinto con especias', 'Spiced red wine pears', 'Pere al vino rosso speziate'],
        [['pera', 150], ['vino_tinto', 100], ['azucar', 25], ['canela', 1], ['naranja', 0.2]]),
      gluten: d(['Torta de nueces y chocolate sin harina', 'Flourless walnut and chocolate cake', 'Torta di noci e cioccolato senza farina'],
        [['nueces', 30], ['chocolate_amargo', 30], ['huevo', 1], ['azucar', 20], ['manteca', 15]]),
      full: d(['Tarta tatin de manzana con helado de crema', 'Apple tarte tatin with vanilla ice cream', 'Tarte tatin di mele con gelato alla crema'],
        [['manzana', 150], ['hojaldre', 50], ['manteca', 20], ['azucar', 30], ['helado_crema', 70]]),
    },
  },

  // INVIERNO (21 jun – 20 sep)
  inv: {
    ent: {
      vegano: d(['Crema de puerros y papas con ajo crocante', 'Leek and potato velouté with crispy garlic', 'Vellutata di porri e patate con aglio croccante'],
        [['puerro', 120], ['papa', 100], ['caldo_vegetal', 250], ['aceite_oliva', 15], ['ajo', 3]]),
      vegetariano: d(['Ensalada tibia de remolacha asada, queso de cabra y nueces', 'Warm roasted beetroot salad with goat cheese and walnuts', 'Insalata tiepida di barbabietola arrosto, formaggio di capra e noci'],
        [['remolacha', 150], ['queso_cabra', 40], ['nueces', 10], ['rucula', 20], ['naranja', 0.2], ['aceite_oliva', 10], ['vinagre_vino', 5]]),
      carne: d(['Sopa de cebolla gratinada', 'French onion soup gratinée', 'Zuppa di cipolle gratinata'],
        [['cebolla', 200], ['caldo_carne', 250], ['pan_rustico', 30], ['gruyere', 40], ['manteca', 15], ['tomillo', 1], ['vino_blanco', 30]]),
      pescado: d(['Langostinos al ajillo con pan tostado', 'Garlic prawns with toasted bread', "Gamberi all'aglio con pane tostato"],
        [['langostinos', 100], ['ajo', 8], ['vino_blanco', 30], ['aceite_oliva', 25], ['perejil', 3], ['pan_rustico', 40]]),
    },
    main: {
      vegano: d(['Curry de garbanzos y zapallo con arroz basmati', 'Chickpea and pumpkin curry with basmati rice', 'Curry di ceci e zucca con riso basmati'],
        [['garbanzos', 120], ['zapallo', 120], ['leche_coco', 100], ['tomate_triturado', 60], ['cebolla', 40], ['ajo', 3], ['curry', 3], ['arroz_basmati', 70], ['cilantro', 3]]),
      vegetariano: d(['Ñoquis de papa con gorgonzola y nueces', 'Potato gnocchi with gorgonzola and walnuts', 'Gnocchi di patate con gorgonzola e noci'],
        [['papa', 200], ['harina', 60], ['huevo', 0.25], ['gorgonzola', 50], ['crema_leche', 50], ['nueces', 10]]),
      carne: d(['Bife ancho con salsa de hongos y puré de papas', 'Ribeye with mushroom sauce and mashed potatoes', 'Ribeye con salsa ai funghi e purè di patate'],
        [['bife_ancho', 250], ['hongos', 80], ['crema_leche', 40], ['papa', 200], ['manteca', 15]]),
      pescado: d(['Salmón con lentejas estofadas y puerro', 'Salmon with braised lentils and leek', 'Salmone con lenticchie stufate e porro'],
        [['salmon', 180], ['lentejas', 60], ['puerro', 60], ['zanahoria', 40], ['vino_blanco', 30], ['aceite_oliva', 15], ['mostaza', 5]]),
    },
    pos: {
      vegano: d(['Naranjas caramelizadas con jengibre y chocolate', 'Caramelised oranges with ginger and chocolate', 'Arance caramellate con zenzero e cioccolato'],
        [['naranja', 1], ['chocolate_amargo', 30], ['azucar', 20], ['almendras', 10], ['jengibre', 3]]),
      lactosa: d(['Fondant de chocolate amargo', 'Dark chocolate fondant', 'Fondant al cioccolato fondente'],
        [['chocolate_amargo', 60], ['huevo', 1], ['azucar', 25], ['harina', 10], ['aceite_coco', 15]]),
      gluten: d(['Arroz con leche con naranja y canela', 'Rice pudding with orange and cinnamon', 'Riso al latte con arancia e cannella'],
        [['arroz_risotto', 30], ['leche', 150], ['azucar', 20], ['canela', 1], ['naranja', 0.1]]),
      full: d(['Panqueques con dulce de leche', 'Crêpes (panqueques) with dulce de leche', 'Crêpe (panqueques) con dulce de leche'],
        [['harina', 40], ['leche', 100], ['huevo', 0.5], ['dulce_de_leche', 50], ['manteca', 10], ['azucar', 10]]),
    },
  },

  // PRIMAVERA (21 sep – 20 dic)
  pri: {
    ent: {
      vegano: d(['Ensalada de espárragos, habas y rabanitos con vinagreta de limón', 'Asparagus, broad bean and radish salad with lemon dressing', 'Insalata di asparagi, fave e ravanelli con vinaigrette al limone'],
        [['esparragos', 100], ['habas', 60], ['rabanitos', 30], ['limon', 0.2], ['aceite_oliva', 15], ['menta', 2]]),
      vegetariano: d(['Tarta fina de espárragos y queso de cabra', 'Asparagus and goat cheese tart', 'Sfogliatina di asparagi e formaggio di capra'],
        [['hojaldre', 50], ['esparragos', 80], ['queso_cabra', 40], ['huevo', 0.3]]),
      carne: d(['Espárragos con jamón crudo, huevo poché y parmesano', 'Asparagus with cured ham, poached egg and parmesan', 'Asparagi con prosciutto crudo, uovo in camicia e parmigiano'],
        [['esparragos', 100], ['jamon_crudo', 30], ['huevo', 1], ['parmesano', 10], ['manteca', 5]]),
      pescado: d(['Salmón ahumado con arvejas, rabanitos y crema de limón', 'Smoked salmon with peas, radishes and lemon cream', 'Salmone affumicato con piselli, ravanelli e crema al limone'],
        [['salmon_ahumado', 50], ['arvejas', 60], ['rabanitos', 20], ['crema_leche', 20], ['limon', 0.2], ['pan_rustico', 30], ['cebollin', 2]]),
    },
    main: {
      vegano: d(['Linguine con pesto de arvejas, menta y almendras', 'Linguine with pea, mint and almond pesto', 'Linguine con pesto di piselli, menta e mandorle'],
        [['pasta_larga', 90], ['arvejas', 100], ['menta', 5], ['almendras', 15], ['aceite_oliva', 30], ['ajo', 3], ['limon', 0.2]]),
      vegetariano: d(['Risotto primavera con espárragos, arvejas y parmesano', 'Spring risotto with asparagus, peas and parmesan', 'Risotto primavera con asparagi, piselli e parmigiano'],
        [['arroz_risotto', 80], ['esparragos', 80], ['arvejas', 50], ['caldo_vegetal', 300], ['cebolla', 30], ['parmesano', 25], ['manteca', 20], ['vino_blanco', 40]]),
      carne: d(['Carré de cordero con costra de hierbas y papines', 'Herb-crusted rack of lamb with baby potatoes', 'Carré di agnello in crosta di erbe con patatine novelle'],
        [['carre_cordero', 250], ['mostaza', 10], ['pan_rallado', 15], ['papines', 180], ['arvejas', 50], ['manteca', 15], ['ajo', 3], ['tomillo', 2]]),
      pescado: d(['Trucha en papillote con espárragos y limón', 'Trout en papillote with asparagus and lemon', 'Trota al cartoccio con asparagi e limone'],
        [['trucha', 200], ['esparragos', 80], ['limon', 0.3], ['vino_blanco', 30], ['aceite_oliva', 15], ['eneldo', 2]]),
    },
    pos: {
      vegano: d(['Frutillas con crema de coco y menta', 'Strawberries with coconut cream and mint', 'Fragole con crema di cocco e menta'],
        [['frutillas', 150], ['crema_coco', 60], ['azucar', 15], ['menta', 2], ['almendras', 10]]),
      lactosa: d(['Brownie de chocolate con cerezas', 'Chocolate brownie with cherries', 'Brownie al cioccolato con ciliegie'],
        [['chocolate_amargo', 60], ['huevo', 1], ['azucar', 30], ['aceite_oliva', 15], ['harina', 20], ['cerezas', 60]]),
      gluten: d(['Panna cotta de vainilla con frutillas', 'Vanilla panna cotta with strawberries', 'Panna cotta alla vaniglia con fragole'],
        [['crema_leche', 120], ['leche', 40], ['azucar', 20], ['gelatina', 2], ['vainilla', 3], ['frutillas', 80]]),
      full: d(['Cheesecake en vaso con frutillas', 'Strawberry cheesecake in a glass', 'Cheesecake al bicchiere con fragole'],
        [['queso_crema', 70], ['galletitas', 25], ['manteca', 10], ['crema_leche', 40], ['azucar', 15], ['frutillas', 60]]),
    },
  },
};
