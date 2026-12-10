// Menú italiano (inspirado en el norte de Italia), de 2 a 8 comensales: va todo en un solo precio con el traslado.
// Hoy lleva la entrada; para sumar principal y postre se agregan platos a esta lista (n y d: [es, en, it];
// i: ingredientes por comensal en g, ml o unidades; a: alérgenos).
// La focaccia viaja lista en bandeja (48 h de fermentación en frío) y se hornea en el horno de la casa.
export const ITALIAN_DISHES = [
  {
    key: 'focaccia',
    icon: 'wheat',
    file: 'focaccia',
    wine: 'espumante',
    a: ['gluten'],
    n: ['Focaccia de 48 horas con tomate y albahaca', '48-hour focaccia with tomato and basil', 'Focaccia di 48 ore con pomodoro e basilico'],
    d: [
      'Masa de 90 % de hidratación con 48 horas de fermentación y pliegues a la italiana, harina Caputo, tomate pelado de Italia, albahaca local y aceite de oliva de Mendoza. Se hornea en su casa y se sirve tibia, con salame, bondiola y jamón crudo locales.',
      'A 90 % hydration dough, folded the Italian way and fermented for 48 hours, made with Caputo flour, peeled Italian tomatoes, local basil and Mendoza olive oil. Baked in your home and served warm, with local salami, cured pork neck and prosciutto.',
      'Impasto al 90 % di idratazione, con pieghe all’italiana e 48 ore di fermentazione, farina Caputo, pomodori pelati italiani, basilico locale e olio d’oliva di Mendoza. Cotta a casa sua e servita tiepida, con salame, capocollo e prosciutto crudo locali.',
    ],
    i: [['harina_caputo', 75], ['aceite_oliva', 20], ['sal_gruesa', 2], ['levadura', 1], ['tomate_pelado', 50], ['albahaca', 2], ['salame', 40], ['bondiola_curada', 40], ['jamon_crudo', 40]],
  },
];
