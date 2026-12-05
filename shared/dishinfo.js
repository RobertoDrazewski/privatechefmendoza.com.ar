// Ficha de cada plato. Clave: <estación>-<curso>-<línea>, igual que el nombre de la foto.
//   d  descripción [es, en, it]      p  preparación previa en minutos (para hasta 2 porciones)
//   c  cocción y terminación         r  reposo o enfriado pasivo
//   s  receta, paso a paso (solo visible en el panel de administración)
// Los tiempos y las recetas son una base de trabajo: se ajustan desde el panel (Recetas).
const x = (d, p, c, r, s) => ({ d, p, c, r, s });

export const DEFAULT_DISHINFO = {
  // ── VERANO ───────────────────────────────────────────
  'ver-ent-vegano': x(
    ['Tomates maduros y durazno licuados hasta alcanzar una textura sedosa, servidos muy fríos y coronados con un aceite de albahaca de verde intenso. Fresco, frutal y de acidez delicada.',
      'Ripe tomatoes and peach blended to a silken texture, served well chilled and crowned with a vivid basil oil. Fresh, fruity and delicately acidic.',
      'Pomodori maturi e pesca frullati fino a ottenere una consistenza vellutata, serviti ben freddi e coronati da un olio al basilico dal verde intenso. Fresco, fruttato, di delicata acidità.'],
    25, 3, 40,
    ['Escaldar y pelar los tomates; cortarlos junto con el durazno y el pepino.', 'Licuar con el vinagre y el aceite hasta emulsionar; pasar por tamiz fino.', 'Enfriar sobre baño de hielo hasta el momento del servicio.', 'Blanquear la albahaca 10 segundos, licuar con aceite y colar para obtener el aceite verde.', 'Servir en plato hondo frío, con unas gotas de aceite de albahaca y flor de sal.']),
  'ver-ent-vegetariano': x(
    ['Burrata cremosa sobre tomates cherry asados lentamente, que concentran su dulzor, con pesto de albahaca y piñones tostados. Se acompaña con pan rústico crocante.',
      'Creamy burrata over slow-roasted cherry tomatoes that concentrate their sweetness, with basil pesto and toasted pine nuts, served with crisp rustic bread.',
      'Burrata cremosa su pomodorini arrostiti lentamente, che ne concentrano la dolcezza, con pesto al basilico e pinoli tostati. Accompagnata da pane rustico croccante.'],
    15, 25, 0,
    ['Sacar la burrata de la heladera 20 minutos antes de servir.', 'Asar los tomates cherry con aceite a 160 °C durante 25 minutos.', 'Majar la albahaca con los piñones tostados y el aceite para el pesto.', 'Tostar el pan rústico en rebanadas finas.', 'Emplatar la burrata al centro con los tomates, el pesto y el pan.']),
  'ver-ent-carne': x(
    ['Láminas finísimas de lomo, aliñadas al momento con limón y aceite de oliva, sobre rúcula, lascas de parmesano y alcaparras. Un clásico de textura delicada y sabor limpio.',
      'Paper-thin slices of beef fillet, dressed at the last moment with lemon and olive oil, over rocket, shavings of parmesan and capers. A classic of delicate texture and clean flavour.',
      "Fettine sottilissime di filetto, condite all'ultimo con limone e olio d'oliva, su rucola, scaglie di parmigiano e capperi. Un classico dalla consistenza delicata e dal gusto pulito."],
    25, 2, 0,
    ['Enfriar el lomo en el freezer entre 30 y 40 minutos para cortarlo con precisión.', 'Cortar láminas casi transparentes con cuchillo largo y apoyarlas entre films.', 'Preparar la emulsión de limón y aceite de oliva.', 'Disponer el lomo en el plato con la rúcula, las lascas de parmesano y las alcaparras.', 'Aliñar y servir de inmediato.']),
  'ver-ent-pescado': x(
    ['Langostinos salteados a fuego vivo, jugosos y apenas caramelizados, sobre una ensalada de melón y menta que aporta frescura y dulzor. Un plato ligero y luminoso.',
      'Prawns seared over high heat, juicy and lightly caramelised, on a salad of melon and mint that adds freshness and sweetness. A light, luminous dish.',
      "Gamberi saltati a fuoco vivo, succosi e appena caramellati, su un'insalata di melone e menta che dona freschezza e dolcezza. Un piatto leggero e luminoso."],
    20, 6, 0,
    ['Limpiar los langostinos y secarlos muy bien.', 'Cortar el melón en dados y marinarlo con menta, limón y aceite.', 'Saltear los langostinos a fuego fuerte, 2 minutos por lado.', 'Disponer la ensalada fría en el plato y los langostinos tibios encima.', 'Terminar con un hilo de aceite de oliva y hojas de menta.']),
  'ver-main-vegano': x(
    ["Risotto cremoso de choclo y zucchini, cocinado lentamente con caldo de verduras hasta alcanzar el punto all'onda. Se termina con aceite de albahaca fresco; su cremosidad nace del propio arroz.",
      "Creamy sweetcorn and zucchini risotto, slowly cooked in vegetable stock to a perfect all'onda consistency. Finished with fresh basil oil; its creaminess comes from the rice itself.",
      "Risotto cremoso di mais e zucchine, cotto lentamente nel brodo vegetale fino alla consistenza all'onda. Rifinito con olio al basilico fresco: la cremosità nasce dal riso stesso."],
    25, 28, 0,
    ['Desgranar el choclo y cortar el zucchini en dados pequeños.', 'Sofreír la cebolla, tostar el arroz y desglasar con vino blanco.', 'Agregar caldo caliente de a poco, removiendo, durante 16 a 18 minutos.', 'Incorporar el choclo y el zucchini en los últimos 6 minutos.', 'Terminar con aceite de oliva fuera del fuego y aceite de albahaca.']),
  'ver-main-vegetariano': x(
    ['Capas de berenjena dorada, salsa de tomate perfumada con albahaca y mozzarella fundida, gratinadas con parmesano. Un plato de la cocina italiana, profundo y reconfortante.',
      'Layers of golden aubergine, basil-scented tomato sauce and melted mozzarella, gratinéed with parmesan. A deep, comforting dish from the Italian kitchen.',
      'Strati di melanzane dorate, salsa di pomodoro profumata al basilico e mozzarella filante, gratinati con parmigiano. Un piatto della cucina italiana, profondo e rassicurante.'],
    40, 45, 0,
    ['Cortar la berenjena en láminas, salarla y dejarla drenar 15 minutos.', 'Dorar las láminas al horno o a la plancha con aceite.', 'Cocinar la salsa de tomate con albahaca durante 15 minutos.', 'Armar capas de berenjena, salsa, mozzarella y parmesano.', 'Hornear a 190 °C durante 25 minutos y reposar 5 minutos antes de servir.']),
  'ver-main-carne': x(
    ['Bife de chorizo sellado a la perfección, de costra dorada e interior jugoso, acompañado de papas rústicas al horno con ajo y romero y una ensalada de tomate de estación.',
      'Sirloin seared to perfection, with a golden crust and juicy centre, served with rustic oven potatoes with garlic and rosemary and a seasonal tomato salad.',
      "Bife di lombo scottato alla perfezione, con crosticina dorata e cuore succoso, accompagnato da patate rustiche al forno con aglio e rosmarino e un'insalata di pomodori di stagione."],
    20, 35, 0,
    ['Cortar las papas rústicas, condimentar con aceite, ajo y romero y hornear 35 minutos.', 'Temperar el bife 30 minutos fuera de la heladera y secarlo.', 'Sellar en sartén muy caliente con aceite y, luego, manteca; 4 a 5 minutos en total.', 'Reposar la carne 5 minutos antes de cortar.', 'Servir con la ensalada de tomate aliñada y las papas.']),
  'ver-main-pescado': x(
    ['Filete de trucha a la plancha, de piel crujiente y carne nacarada, con papines, chauchas tiernas y alcaparras. Se termina con limón y perejil fresco.',
      'Griddled trout fillet with crisp skin and pearly flesh, served with baby potatoes, tender green beans and capers, finished with lemon and fresh parsley.',
      'Filetto di trota alla piastra con pelle croccante e carne perlata, accompagnato da patatine novelle, fagiolini teneri e capperi. Rifinito con limone e prezzemolo fresco.'],
    20, 25, 0,
    ['Cocer los papines en agua con sal y dorarlos apenas en sartén.', 'Blanquear las chauchas 3 minutos y enfriarlas.', 'Secar la trucha y cocinarla a la plancha, primero del lado de la piel, 4 minutos.', 'Saltear las chauchas con alcaparras y aceite.', 'Emplatar y terminar con limón y perejil picado.']),
  'ver-pos-vegano': x(
    ['Duraznos asados hasta caramelizar su jugo, con crema de coco ligera, almendras tostadas y un toque de menta. Un postre vegano, fragante y de dulzor natural.',
      'Peaches roasted until their juices caramelise, with light coconut cream, toasted almonds and a touch of mint. A vegan dessert, fragrant and naturally sweet.',
      'Pesche arrostite fino a caramellarne il succo, con leggera crema di cocco, mandorle tostate e un tocco di menta. Un dessert vegano, profumato e dal dolce naturale.'],
    15, 25, 0,
    ['Cortar los duraznos por la mitad y retirar el carozo.', 'Espolvorear con azúcar mascabo y asar a 200 °C durante 20 a 25 minutos.', 'Tostar las almendras en seco.', 'Servir los duraznos tibios con la crema de coco bien fría.', 'Terminar con las almendras y hojas de menta.']),
  'ver-pos-lactosa': x(
    ['Mousse de chocolate amargo, aireada y de intenso sabor a cacao, sin lactosa, servida con frutos rojos frescos que aportan acidez.',
      'Dark chocolate mousse, airy and intensely cocoa-rich, lactose-free, served with fresh red berries that add a touch of acidity.',
      'Mousse di cioccolato fondente, aerea e dal sapore intenso di cacao, senza lattosio, servita con frutti rossi freschi che ne bilanciano la dolcezza.'],
    30, 0, 120,
    ['Fundir el chocolate amargo a baño María y dejarlo entibiar.', 'Incorporar las yemas, una a una.', 'Montar las claras (de huevo pasteurizado) a punto nieve con el azúcar.', 'Integrar las claras al chocolate con movimientos envolventes.', 'Repartir en copas, enfriar al menos 2 horas y servir con los frutos rojos.']),
  'ver-pos-gluten': x(
    ['Merengue crocante por fuera y suave en el interior, con crema batida y frutas de verano maduras. Ligera y sin gluten.',
      'Meringue crisp outside and soft within, with whipped cream and ripe summer fruit. Light and gluten-free.',
      'Meringa croccante fuori e morbida dentro, con panna montata e frutta estiva matura. Leggera e senza glutine.'],
    20, 75, 30,
    ['Montar las claras con el azúcar hasta obtener un merengue firme y brillante.', 'Formar nidos individuales sobre papel de horno.', 'Hornear a 100 °C durante 70 a 75 minutos y dejar enfriar dentro del horno.', 'Montar la crema de leche a punto blando.', 'Armar con la crema y las frutas de verano al momento de servir.']),
  'ver-pos-full': x(
    ['Capas de vainillas empapadas en café con una crema de mascarpone aireada, terminadas con cacao amargo. El postre italiano por excelencia, en su versión más fiel.',
      'Layers of coffee-soaked ladyfingers with an airy mascarpone cream, finished with bitter cocoa. The quintessential Italian dessert in its most faithful form.',
      'Strati di savoiardi inzuppati nel caffè con una crema di mascarpone leggera, finiti con cacao amaro. Il dolce italiano per eccellenza, nella sua versione più fedele.'],
    30, 0, 120,
    ['Preparar el café y dejarlo entibiar.', 'Batir las yemas con el azúcar a baño María hasta espesar y enfriar.', 'Incorporar el mascarpone y las claras (de huevo pasteurizado) a punto nieve.', 'Empapar las vainillas rápidamente y armar capas con la crema.', 'Enfriar al menos 2 horas y espolvorear con cacao al servir.']),

  // ── OTOÑO ────────────────────────────────────────────
  'oto-ent-vegano': x(
    ['Crema aterciopelada de zapallo asado, de dulzor profundo y notas de salvia, con nueces tostadas que aportan contraste y aroma.',
      'Velvety roasted pumpkin soup of deep sweetness with notes of sage, topped with toasted walnuts for contrast and aroma.',
      'Vellutata di zucca arrosto dal dolce profondo e dalle note di salvia, con noci tostate che regalano contrasto e profumo.'],
    15, 40, 0,
    ['Asar el zapallo con aceite y salvia a 200 °C durante 30 minutos.', 'Sofreír la cebolla y agregar el zapallo con el caldo; hervir 10 minutos.', 'Licuar hasta obtener una textura aterciopelada y rectificar la sal.', 'Tostar las nueces en seco y picarlas.', 'Servir caliente con las nueces y un hilo de aceite de oliva.']),
  'oto-ent-vegetariano': x(
    ['Pan rústico tostado con hongos salteados al ajo y tomillo, queso de cabra cremoso y un hilo de miel. Terroso, ácido y levemente dulce.',
      'Toasted rustic bread topped with mushrooms sautéed with garlic and thyme, creamy goat cheese and a thread of honey. Earthy, tangy and gently sweet.',
      "Pane rustico tostato con funghi saltati all'aglio e timo, formaggio di capra cremoso e un filo di miele. Terroso, acidulo e leggermente dolce."],
    15, 12, 0,
    ['Limpiar y laminar los hongos.', 'Saltearlos a fuego fuerte con aceite, ajo y tomillo hasta dorar.', 'Tostar el pan rústico.', 'Untar el queso de cabra y distribuir los hongos tibios.', 'Terminar con miel y unas hojas de tomillo.']),
  'oto-ent-carne': x(
    ['Peras salteadas hasta caramelizar ligeramente, panceta crocante y queso azul, sobre hojas de rúcula aliñadas con vinagre balsámico y nueces.',
      'Pears sautéed until lightly caramelised, crisp pancetta and blue cheese on dressed rocket leaves with balsamic vinegar and walnuts.',
      'Pere saltate fino a una leggera caramellatura, pancetta croccante e formaggio blu su foglie di rucola condite con aceto balsamico e noci.'],
    15, 12, 0,
    ['Cortar la panceta en bastones y dorarla hasta que quede crocante.', 'Saltear las peras en gajos en la grasa de la panceta, 3 minutos.', 'Aliñar la rúcula con aceite y vinagre balsámico.', 'Disponer las hojas, las peras tibias y la panceta.', 'Terminar con el queso azul desmenuzado y las nueces.']),
  'oto-ent-pescado': x(
    ['Trucha ahumada en dados finos con manzana verde crujiente y crema de leche con cebollín, servida sobre pan tostado. Fresca, ahumada y ácida.',
      'Smoked trout in fine dice with crisp green apple and chive cream, served on toasted bread. Fresh, smoky and tangy.',
      'Trota affumicata a dadini con mela verde croccante e panna con erba cipollina, servita su pane tostato. Fresca, affumicata e acidula.'],
    20, 0, 0,
    ['Cortar la trucha ahumada y la manzana verde en dados finos.', 'Mezclar la crema de leche con cebollín picado.', 'Combinar suavemente con la trucha y la manzana.', 'Tostar el pan en rebanadas finas.', 'Emplatar con un aro y servir bien frío.']),
  'oto-main-vegano': x(
    ['Ñoquis de zapallo livianos, sin huevo ni lácteos, con un ragú de hongos reducido en Malbec y tomillo. Profundo, terroso y de gran carácter.',
      'Light pumpkin gnocchi, free of egg and dairy, in a mushroom ragù reduced with Malbec and thyme. Deep, earthy and full of character.',
      'Gnocchi di zucca leggeri, senza uova né latticini, con un ragù di funghi ridotto al Malbec e timo. Profondo, terroso e di grande carattere.'],
    50, 30, 0,
    ['Asar el zapallo, escurrirlo y pisarlo.', 'Mezclar con harina hasta lograr una masa suave; formar y cortar los ñoquis.', 'Cocinar los hongos con cebolla, desglasar con Malbec y reducir con tomillo.', 'Hervir los ñoquis; están listos cuando suben a la superficie.', 'Saltearlos brevemente con el ragú y servir.']),
  'oto-main-vegetariano': x(
    ['Risotto cremoso de hongos salteados, mantecado con parmesano y perfumado con perejil. Un clásico otoñal de sabor profundo.',
      'Creamy risotto of sautéed mushrooms, finished with butter and parmesan and scented with parsley. An autumn classic of deep flavour.',
      'Risotto cremoso di funghi saltati, mantecato con burro e parmigiano e profumato al prezzemolo. Un classico autunnale dal sapore profondo.'],
    20, 28, 0,
    ['Saltear los hongos aparte hasta dorar.', 'Sofreír la cebolla, tostar el arroz y desglasar con vino blanco.', 'Cocinar con caldo caliente, de a poco, 16 a 18 minutos.', 'Incorporar los hongos al final.', 'Mantecar con manteca y parmesano; terminar con perejil.']),
  'oto-main-carne': x(
    ['Medallón de lomo en su punto, con una reducción de Malbec brillante y puré sedoso de batata. Elegante, de sabores profundos y textura suave.',
      'Beef medallion cooked to point, with a glossy Malbec reduction and silky sweet potato purée. Elegant, deeply flavoured and soft in texture.',
      'Medaglione di filetto cotto al punto, con una lucida riduzione di Malbec e purè setoso di patata dolce. Elegante, dai sapori profondi e dalla consistenza morbida.'],
    25, 30, 0,
    ['Hervir la batata, pisarla con manteca y rectificar la sal.', 'Reducir el Malbec con cebolla y tomillo hasta lograr una salsa con cuerpo; colar y montar con manteca.', 'Temperar y secar los medallones.', 'Sellar a fuego fuerte, 3 a 4 minutos por lado, y reposar 5 minutos.', 'Servir sobre el puré con la reducción.']),
  'oto-main-pescado': x(
    ['Trucha dorada en manteca de salvia, sobre un puré aterciopelado de coliflor, con nueces tostadas y un toque de limón.',
      'Trout browned in sage butter over a velvety cauliflower purée, with toasted walnuts and a hint of lemon.',
      'Trota dorata nel burro e salvia su un vellutato purè di cavolfiore, con noci tostate e un accenno di limone.'],
    20, 25, 0,
    ['Hervir la coliflor hasta que esté tierna y procesarla con manteca hasta lograr un puré fino.', 'Tostar las nueces en seco.', 'Dorar la trucha del lado de la piel, 4 minutos.', 'Agregar manteca y salvia y bañar el pescado.', 'Servir sobre el puré con las nueces y unas gotas de limón.']),
  'oto-pos-vegano': x(
    ['Manzanas asadas hasta ablandarse, con un crumble de nueces, avena y canela que aporta textura crocante. Un postre vegano reconfortante y especiado.',
      'Baked apples with a walnut, oat and cinnamon crumble for a crisp contrast. A comforting, spiced vegan dessert.',
      'Mele al forno con un crumble di noci, avena e cannella dalla nota croccante. Un dessert vegano rassicurante e speziato.'],
    20, 35, 0,
    ['Descorazonar las manzanas.', 'Mezclar nueces picadas, avena, azúcar mascabo, canela y aceite de coco.', 'Rellenar las manzanas con el crumble.', 'Hornear a 180 °C durante 30 a 35 minutos.', 'Servir tibias.']),
  'oto-pos-lactosa': x(
    ['Peras cocidas lentamente en vino tinto con canela y cáscara de naranja, hasta quedar lustrosas y perfumadas. Sin lactosa.',
      'Pears gently poached in red wine with cinnamon and orange peel until glossy and fragrant. Lactose-free.',
      "Pere cotte lentamente nel vino rosso con cannella e scorza d'arancia, fino a diventare lucide e profumate. Senza lattosio."],
    15, 40, 0,
    ['Pelar las peras conservando el tallo.', 'Llevar a hervor el vino con el azúcar, la canela y la cáscara de naranja.', 'Cocinar las peras a fuego bajo entre 30 y 40 minutos, dándolas vuelta.', 'Reducir el líquido a punto almíbar.', 'Servir tibias con el almíbar.']),
  'oto-pos-gluten': x(
    ['Torta densa y húmeda de nueces y chocolate amargo, sin harina, de miga fina y sabor intenso. Sin gluten.',
      'Dense, moist flourless cake of walnuts and dark chocolate, fine-crumbed and intensely flavoured. Gluten-free.',
      'Torta densa e umida di noci e cioccolato fondente, senza farina, dalla mollica fine e dal sapore intenso. Senza glutine.'],
    25, 35, 0,
    ['Triturar las nueces finamente.', 'Fundir el chocolate con la manteca a baño María.', 'Batir los huevos con el azúcar e integrar el chocolate y las nueces.', 'Hornear en moldes individuales a 170 °C durante 30 a 35 minutos.', 'Dejar entibiar antes de desmoldar.']),
  'oto-pos-full': x(
    ['Manzanas caramelizadas bajo una masa de hojaldre dorada y crocante, servida tibia con helado de crema. El contraste entre lo caliente y lo helado.',
      'Caramelised apples under golden, crisp puff pastry, served warm with vanilla ice cream. A contrast of hot and cold.',
      'Mele caramellate sotto una sfoglia dorata e croccante, servita tiepida con gelato alla crema. Il contrasto tra caldo e freddo.'],
    25, 40, 0,
    ['Caramelizar el azúcar con la manteca en una sartén apta para horno.', 'Acomodar las manzanas en gajos sobre el caramelo.', 'Cubrir con el hojaldre y hornear a 200 °C durante 30 minutos.', 'Dar vuelta sobre el plato al sacar del horno.', 'Servir tibia con una bocha de helado.']),

  // ── INVIERNO ─────────────────────────────────────────
  'inv-ent-vegano': x(
    ['Crema sedosa de puerros y papas, de sabor suave y reconfortante, con láminas de ajo crocantes que aportan aroma y textura.',
      'Silky leek and potato soup of gentle, comforting flavour, topped with crisp garlic slices for aroma and texture.',
      'Vellutata di porri e patate dal sapore delicato e confortante, con lamelle di aglio croccanti che regalano profumo e consistenza.'],
    15, 30, 0,
    ['Cortar los puerros y las papas.', 'Sudar los puerros con aceite sin dorarlos.', 'Agregar las papas y el caldo; cocinar 20 minutos.', 'Licuar hasta lograr una crema fina.', 'Freír láminas de ajo hasta dorar y servir sobre la crema.']),
  'inv-ent-vegetariano': x(
    ['Remolachas asadas, de dulzor terroso, con queso de cabra, nueces tostadas, rúcula y un toque de naranja y vinagre. Equilibrada y colorida.',
      'Roasted beetroot of earthy sweetness with goat cheese, toasted walnuts, rocket and a touch of orange and vinegar. Balanced and colourful.',
      'Barbabietole arrostite dal dolce terroso con formaggio di capra, noci tostate, rucola e un tocco di arancia e aceto. Equilibrata e colorata.'],
    15, 50, 0,
    ['Envolver las remolachas en papel de aluminio y asar a 190 °C durante 45 a 50 minutos.', 'Pelarlas tibias y cortarlas en gajos.', 'Preparar la vinagreta con naranja, vinagre y aceite.', 'Aliñar las remolachas y la rúcula.', 'Terminar con el queso de cabra y las nueces.']),
  'inv-ent-carne': x(
    ['Cebollas caramelizadas lentamente en un caldo profundo de carne y vino blanco, con un crostini gratinado de gruyère. Un clásico de la brasserie francesa.',
      'Slowly caramelised onions in a deep beef broth with white wine, topped with a gruyère gratin crouton. A classic of the French brasserie.',
      'Cipolle caramellate lentamente in un profondo brodo di carne e vino bianco, coronate da un crostino gratinato al gruyère. Un classico della brasserie francese.'],
    20, 60, 0,
    ['Cortar las cebollas en juliana fina.', 'Caramelizarlas con manteca a fuego bajo durante 40 minutos.', 'Desglasar con vino blanco, agregar el caldo y el tomillo; cocinar 20 minutos.', 'Tostar el pan y cubrirlo con gruyère.', 'Gratinar bajo el grill y servir sobre la sopa muy caliente.']),
  'inv-ent-pescado': x(
    ['Langostinos salteados en aceite de oliva con ajo laminado y vino blanco, servidos con pan tostado para recoger su jugo aromático.',
      'Prawns sautéed in olive oil with sliced garlic and white wine, served with toasted bread to soak up the aromatic juices.',
      "Gamberi saltati in olio d'oliva con aglio a lamelle e vino bianco, serviti con pane tostato per raccogliere il fondo aromatico."],
    15, 8, 0,
    ['Limpiar los langostinos y secarlos.', 'Dorar el ajo laminado en aceite sin quemarlo.', 'Saltear los langostinos a fuego fuerte, 2 minutos por lado.', 'Desglasar con vino blanco y reducir 1 minuto.', 'Servir con perejil y pan tostado.']),
  'inv-main-vegano': x(
    ['Curry suave de garbanzos y zapallo, cocido en leche de coco y especias, con arroz basmati aromático y cilantro fresco. Reconfortante y vegano.',
      'Mild chickpea and pumpkin curry simmered in coconut milk and spices, with fragrant basmati rice and fresh coriander. Comforting and vegan.',
      'Curry delicato di ceci e zucca cotto nel latte di cocco e spezie, con riso basmati profumato e coriandolo fresco. Confortante e vegano.'],
    20, 35, 0,
    ['Cortar el zapallo en cubos.', 'Sofreír la cebolla y el ajo con el curry.', 'Agregar el tomate, la leche de coco, el zapallo y los garbanzos; cocinar 25 minutos.', 'Cocer el arroz basmati.', 'Servir con cilantro picado.']),
  'inv-main-vegetariano': x(
    ['Ñoquis de papa delicados, en una cremosa salsa de gorgonzola, con nueces que aportan textura. Intenso, untuoso y muy italiano.',
      'Delicate potato gnocchi in a creamy gorgonzola sauce with walnuts for texture. Intense, rich and unmistakably Italian.',
      'Gnocchi di patate delicati in una cremosa salsa al gorgonzola, con noci che regalano consistenza. Intenso, avvolgente e molto italiano.'],
    45, 25, 0,
    ['Hornear o hervir las papas, pelarlas y pisarlas en caliente.', 'Mezclar con huevo y harina sin amasar de más; formar los ñoquis.', 'Fundir el gorgonzola con la crema a fuego bajo.', 'Hervir los ñoquis hasta que suban a la superficie.', 'Saltear en la salsa y servir con las nueces.']),
  'inv-main-carne': x(
    ['Bife ancho sellado, de grasa intramuscular y gran sabor, con una salsa cremosa de hongos y un puré de papas aterciopelado.',
      'Seared ribeye, richly marbled and full of flavour, with a creamy mushroom sauce and velvety mashed potatoes.',
      'Ribeye scottato, ben marezzato e ricco di sapore, con una cremosa salsa ai funghi e un purè di patate vellutato.'],
    20, 30, 0,
    ['Hervir las papas, pisarlas con manteca y rectificar la sal.', 'Saltear los hongos, agregar la crema y reducir.', 'Temperar y secar el bife.', 'Sellar a fuego fuerte, 4 a 5 minutos por lado, y reposar 5 minutos.', 'Servir con la salsa de hongos y el puré.']),
  'inv-main-pescado': x(
    ['Salmón de carne rosada y jugosa, sobre lentejas estofadas con puerro, zanahoria y vino blanco, con un toque de mostaza.',
      'Rosy, juicy salmon over braised lentils with leek, carrot and white wine, with a touch of mustard.',
      'Salmone rosato e succoso su lenticchie stufate con porro, carota e vino bianco, con un tocco di senape.'],
    20, 40, 0,
    ['Cortar el puerro y la zanahoria en dados finos.', 'Estofar con aceite y vino blanco; agregar las lentejas y cocinar hasta que estén tiernas, 25 a 30 minutos.', 'Terminar con la mostaza.', 'Cocinar el salmón en sartén, 4 minutos del lado de la piel y 1 minuto del otro.', 'Servir sobre las lentejas.']),
  'inv-pos-vegano': x(
    ['Naranjas caramelizadas con jengibre fresco, acompañadas de chocolate amargo y almendras tostadas. Cítrico, aromático y sin lácteos ni huevo.',
      'Caramelised oranges with fresh ginger, served with dark chocolate and toasted almonds. Citrusy, aromatic and free of dairy and eggs.',
      'Arance caramellate con zenzero fresco, accompagnate da cioccolato fondente e mandorle tostate. Agrumato, aromatico e senza latticini né uova.'],
    15, 15, 0,
    ['Pelar las naranjas a vivo y cortarlas en rodajas.', 'Hacer un caramelo con el azúcar y el jengibre rallado.', 'Pasar las rodajas por el caramelo 2 minutos.', 'Tostar las almendras y rallar el chocolate.', 'Servir las naranjas con el chocolate y las almendras.']),
  'inv-pos-lactosa': x(
    ['Bizcocho tibio de chocolate amargo con centro fluido, elaborado con aceite de coco y sin lactosa. Intenso y sedoso.',
      'Warm dark chocolate cake with a molten centre, made with coconut oil and lactose-free. Intense and silky.',
      'Tortino tiepido di cioccolato fondente dal cuore fluido, preparato con olio di cocco e senza lattosio. Intenso e setoso.'],
    20, 15, 0,
    ['Fundir el chocolate con el aceite de coco a baño María.', 'Batir el huevo con el azúcar; incorporar el chocolate y la harina.', 'Rellenar moldes individuales.', 'Hornear a 200 °C durante 10 a 12 minutos.', 'Desmoldar al momento y servir tibio.']),
  'inv-pos-gluten': x(
    ['Arroz con leche cocinado lentamente hasta alcanzar una textura cremosa, perfumado con canela y cáscara de naranja. Sin gluten.',
      'Rice pudding slowly cooked to a creamy texture, scented with cinnamon and orange zest. Gluten-free.',
      "Riso al latte cotto lentamente fino a una consistenza cremosa, profumato alla cannella e scorza d'arancia. Senza glutine."],
    10, 45, 0,
    ['Calentar la leche con la canela y la cáscara de naranja.', 'Agregar el arroz y el azúcar.', 'Cocinar a fuego bajo entre 40 y 45 minutos, removiendo.', 'Retirar la canela y la cáscara.', 'Servir tibio con canela espolvoreada.']),
  'inv-pos-full': x(
    ['Panqueques finos y delicados, enrollados y rellenos de abundante dulce de leche, con una fina costra de azúcar caramelizada. Un clásico argentino.',
      'Thin, delicate crêpes (panqueques) rolled around generous dulce de leche, with a fine caramelised sugar crust. An Argentine classic.',
      'Crêpe (panqueques) sottili e delicate, arrotolate e ripiene di abbondante dulce de leche, con una fine crosta di zucchero caramellato. Un classico argentino.'],
    25, 15, 0,
    ['Preparar la masa con harina, leche, huevo y manteca fundida; dejar reposar 20 minutos.', 'Cocinar los panqueques finos en sartén antiadherente.', 'Rellenar con dulce de leche y enrollar.', 'Espolvorear con azúcar y caramelizar con soplete o plancha.', 'Servir de inmediato.']),

  // ── PRIMAVERA ────────────────────────────────────────
  'pri-ent-vegano': x(
    ['Espárragos y habas tiernas apenas blanqueados, con rabanitos crujientes y vinagreta de limón y menta. Verde, fresca y vegetal.',
      'Lightly blanched asparagus and young broad beans with crisp radishes and a lemon and mint dressing. Green, fresh and vibrant.',
      'Asparagi e fave tenere appena sbollentati, con ravanelli croccanti e vinaigrette di limone e menta. Verde, fresca e vegetale.'],
    25, 8, 0,
    ['Pelar las habas y blanquearlas junto con los espárragos 2 a 3 minutos.', 'Enfriar en agua con hielo.', 'Cortar los rabanitos en láminas finas.', 'Preparar la vinagreta de limón, aceite y menta.', 'Combinar y servir de inmediato.']),
  'pri-ent-vegetariano': x(
    ['Hojaldre crocante con espárragos tiernos y queso de cabra, ligado con huevo. Una tarta fina, aromática y delicada.',
      'Crisp puff pastry with tender asparagus and goat cheese, bound with egg. A thin, aromatic, delicate tart.',
      'Sfoglia croccante con asparagi teneri e formaggio di capra, legata con uovo. Una sfogliatina sottile, aromatica e delicata.'],
    20, 25, 0,
    ['Estirar el hojaldre y pincharlo.', 'Cubrir con el queso de cabra desmenuzado y el huevo batido.', 'Disponer los espárragos blanqueados.', 'Hornear a 200 °C durante 20 a 25 minutos.', 'Servir tibia.']),
  'pri-ent-carne': x(
    ['Espárragos tiernos con jamón crudo, huevo poché de yema fluida y parmesano, con un toque de manteca. Elegante y sabroso.',
      'Tender asparagus with cured ham, a poached egg with a runny yolk and parmesan, with a touch of butter. Elegant and savoury.',
      'Asparagi teneri con prosciutto crudo, uovo in camicia dal tuorlo fluido e parmigiano, con un tocco di burro. Elegante e saporito.'],
    15, 12, 0,
    ['Blanquear los espárragos 3 minutos.', 'Pochar los huevos en agua apenas vibrante.', 'Saltear los espárragos con manteca.', 'Disponer con el jamón crudo.', 'Coronar con el huevo y el parmesano.']),
  'pri-ent-pescado': x(
    ['Salmón ahumado con arvejas tiernas, rabanitos y una crema de limón fresca, sobre pan tostado. Delicado, cítrico y primaveral.',
      'Smoked salmon with tender peas, radishes and a fresh lemon cream, on toasted bread. Delicate, citrusy and spring-like.',
      'Salmone affumicato con piselli teneri, ravanelli e una fresca crema al limone, su pane tostato. Delicato, agrumato e primaverile.'],
    20, 5, 0,
    ['Blanquear las arvejas y enfriarlas.', 'Mezclar la crema de leche con limón y cebollín.', 'Tostar el pan en rebanadas finas.', 'Cortar los rabanitos en láminas finas.', 'Emplatar el salmón con las arvejas, los rabanitos y la crema.']),
  'pri-main-vegano': x(
    ['Linguine con un pesto verde de arvejas, menta y almendras, ligero y sin lácteos, con un toque de limón y ajo.',
      'Linguine with a green pea, mint and almond pesto, light and dairy-free, with a hint of lemon and garlic.',
      'Linguine con un pesto verde di piselli, menta e mandorle, leggero e senza latticini, con un tocco di limone e aglio.'],
    20, 15, 0,
    ['Cocer las arvejas 3 minutos.', 'Procesar con menta, almendras, ajo, limón y aceite para obtener el pesto.', 'Hervir los linguine al dente.', 'Mezclar con el pesto y un poco de agua de cocción.', 'Servir con menta fresca.']),
  'pri-main-vegetariano': x(
    ['Risotto cremoso con espárragos y arvejas, mantecado con parmesano. Fresco, verde y delicado.',
      'Creamy risotto with asparagus and peas, finished with parmesan. Fresh, green and delicate.',
      'Risotto cremoso con asparagi e piselli, mantecato con parmigiano. Fresco, verde e delicato.'],
    20, 28, 0,
    ['Cortar los espárragos en trozos y blanquear las arvejas.', 'Sofreír la cebolla, tostar el arroz y desglasar con vino blanco.', 'Cocinar con caldo caliente entre 16 y 18 minutos.', 'Incorporar los espárragos y las arvejas al final.', 'Mantecar con manteca y parmesano.']),
  'pri-main-carne': x(
    ['Carré de cordero cocido rosado, con una costra de hierbas, mostaza y pan rallado, sobre papines dorados con arvejas.',
      'Rack of lamb roasted pink, with a crust of herbs, mustard and breadcrumbs, on golden baby potatoes with peas.',
      'Carré di agnello cotto al sangue, con una crosta di erbe, senape e pangrattato, su patatine novelle dorate con piselli.'],
    25, 35, 0,
    ['Sellar el carré en sartén caliente por todos los lados.', 'Pincelar con mostaza y cubrir con la mezcla de pan rallado, tomillo y ajo.', 'Hornear a 200 °C durante 12 a 15 minutos y reposar 5 minutos.', 'Dorar los papines con manteca y saltear las arvejas.', 'Cortar en costillas y servir.']),
  'pri-main-pescado': x(
    ['Trucha cocida al vapor dentro de su papillote con espárragos, vino blanco, limón y eneldo, que conserva todos sus jugos y aromas.',
      'Trout steamed in its parcel with asparagus, white wine, lemon and dill, which keeps all its juices and aromas.',
      'Trota cotta al vapore nel suo cartoccio con asparagi, vino bianco, limone e aneto, che ne conserva tutti i succhi e gli aromi.'],
    15, 22, 0,
    ['Armar el papillote con papel manteca.', 'Colocar la trucha sobre los espárragos.', 'Agregar el vino blanco, el aceite, el limón y el eneldo.', 'Cerrar herméticamente y hornear a 200 °C durante 18 a 20 minutos.', 'Abrir al momento de servir.']),
  'pri-pos-vegano': x(
    ['Frutillas maduras maceradas con azúcar, crema de coco batida, menta y almendras tostadas. Ligero, fragante y vegano.',
      'Ripe strawberries macerated in sugar, whipped coconut cream, mint and toasted almonds. Light, fragrant and vegan.',
      'Fragole mature macerate nello zucchero, crema di cocco montata, menta e mandorle tostate. Leggero, profumato e vegano.'],
    15, 2, 20,
    ['Cortar las frutillas y macerarlas con azúcar 20 minutos.', 'Enfriar la crema de coco y batirla.', 'Tostar las almendras.', 'Armar en copa o plato hondo.', 'Terminar con menta.']),
  'pri-pos-lactosa': x(
    ['Brownie húmedo de chocolate amargo, elaborado con aceite de oliva y sin lactosa, con cerezas frescas.',
      'Moist dark chocolate brownie made with olive oil, lactose-free, with fresh cherries.',
      "Brownie umido al cioccolato fondente, preparato con olio d'oliva e senza lattosio, con ciliegie fresche."],
    20, 30, 0,
    ['Fundir el chocolate con el aceite de oliva.', 'Batir el huevo con el azúcar; integrar el chocolate y la harina.', 'Hornear a 180 °C durante 22 a 25 minutos.', 'Deshuesar las cerezas.', 'Servir tibio con las cerezas.']),
  'pri-pos-gluten': x(
    ['Panna cotta sedosa de vainilla, de temblor justo, con frutillas frescas. Sin gluten.',
      'Silky vanilla panna cotta with just the right wobble, with fresh strawberries. Gluten-free.',
      'Panna cotta setosa alla vaniglia, dal tremolio giusto, con fragole fresche. Senza glutine.'],
    15, 10, 120,
    ['Hidratar la gelatina en agua fría.', 'Calentar la crema, la leche, el azúcar y la vainilla sin hervir.', 'Disolver la gelatina y colar.', 'Repartir en moldes y enfriar al menos 2 horas.', 'Desmoldar y servir con las frutillas.']),
  'pri-pos-full': x(
    ['Cheesecake cremoso sobre una base de galletitas de manteca, servido en vaso con frutillas frescas.',
      'Creamy cheesecake over a buttery biscuit base, served in a glass with fresh strawberries.',
      'Cheesecake cremoso su una base di biscotti al burro, servito in bicchiere con fragole fresche.'],
    25, 0, 90,
    ['Triturar las galletitas con la manteca derretida.', 'Batir el queso crema con la crema de leche y el azúcar.', 'Armar capas en vasos.', 'Enfriar al menos 90 minutos.', 'Servir con las frutillas.']),
};

/** Fichas vigentes: las del panel sobre las de fábrica. */
export const mergeInfo = (saved) => ({ ...DEFAULT_DISHINFO, ...(saved || {}) });

/** Versión pública: sin la receta. */
export const publicInfo = (info) =>
  Object.fromEntries(Object.entries(info).map(([id, { d, p, c, r }]) => [id, { d, p, c, r }]));
