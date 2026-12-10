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
    i: [['harina_caputo', 75], ['aceite_oliva', 15], ['sal_gruesa', 2], ['levadura', 0.4], ['tomate_pelado', 50], ['albahaca', 2], ['salame', 40], ['bondiola_curada', 40], ['jamon_crudo', 40]],
  },
];

// Ficha de la focaccia: cantidades por comensal (una bandeja de 40 × 30 cm rinde para 8) y pasos.
// Se prueba una vez en el horno propio antes de ofrecerla; si se ajusta algo, se cambia acá y en `i` de arriba.
export const FOCACCIA_PP = { harina: 75, agua: 67.5, sal: 1.75, levadura: 0.3, aceiteMasa: 3, aceiteBandeja: 6, aceiteFinal: 4, tomate: 50 };
export const FOCACCIA_STEPS = [
  'Día 1 · Mezcla: harina Caputo Pizzeria con el agua (90 %), reposo de 30 minutos. Sumar sal, levadura y aceite y amasar a mano hasta integrar.',
  'Día 1 · Pliegues: 4 series cada 30 minutos (estirar un lado y doblarlo sobre la masa, en los cuatro lados). Sin amasar.',
  'Día 1 · Frío: 1 hora a temperatura ambiente y a la heladera (4 °C) en recipiente aceitado.',
  'Día 2 · Bandeja: a las 24 h, pasar a la bandeja bien aceitada, estirar suave sin desgasificar, tapar y volver al frío.',
  'Día 3 · Traslado: bandeja plana, en conservadora con refrigerantes.',
  'En el hogar del cliente: reposo de 1,5 a 2 h a temperatura ambiente hasta que esté suelta y con burbujas. Hoyuelos con los dedos aceitados y un chorro de aceite.',
  'Horno a 230–250 °C, parte baja, 20 a 25 min. El tomate pelado desgarrado y la sal van en los hoyuelos los últimos 5 minutos de armado (antes de hornear).',
  'Al salir: aceite de oliva y albahaca fresca. Servir tibia con salame, bondiola y jamón crudo cortados finos (no se hornean).',
  'Plan B si el horno no rinde: hornear a medias en casa y terminar 5 minutos en lo del cliente. Preguntar en la reserva si entra una bandeja de 40 × 30 cm y si llega a 230 °C.',
];
