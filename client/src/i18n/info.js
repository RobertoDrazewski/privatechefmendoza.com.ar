// Textos de la página de información (FAQ, servicio y políticas) en los tres idiomas.
// Cada sección: id (ancla), icon, title, items [{ i: ícono, t: título, d: texto }]. Las FAQ van como faq [{ q, a }].

const es = {
  title: 'Información y políticas',
  sub: 'Cómo es el servicio, las condiciones de contratación y las respuestas a las consultas más habituales.',
  links: { servicio: 'El servicio', contratacion: 'Contratación', cancelacion: 'Cancelación', privacidad: 'Privacidad', arrepentimiento: 'Revocación', faq: 'Preguntas frecuentes' },
  sections: [
    {
      id: 'servicio', icon: 'knife', title: 'Cómo es el servicio, desde que llego hasta que me voy',
      items: [
        { i: 'car', t: 'Llegada', d: 'Llego al domicilio con la anticipación necesaria para que todo esté listo a la hora que usted eligió. Traigo los productos, mis cuchillos y mi uniforme de trabajo.' },
        { i: 'fridge', t: 'Productos y cadena de frío', d: 'Compro personalmente los productos del servicio y los traslado separados por tipo, en conservadoras con refrigerante, sin interrumpir la cadena de frío. Al llegar los guardo refrigerados hasta usarlos.' },
        { i: 'pin', t: 'Reconocimiento de la cocina', d: 'Reviso el espacio y los utensilios de su cocina, que utilizo durante todo el servicio.' },
        { i: 'knife', t: 'Preparación y cocción', d: 'Elaboro cada plato en su cocina, con productos frescos y elaboraciones propias. Tengo en cuenta las alergias y las preferencias que usted declaró al reservar.' },
        { i: 'hat', t: 'Emplatado y servicio', d: 'Cocino, emplato y sirvo cada plato a la hora pactada.' },
        { i: 'cake', t: 'Postre', d: 'Los postres quedan emplatados en su refrigerador, listos para ser servidos.' },
        { i: 'sparkle', t: 'Limpieza y retiro', d: 'Al terminar, limpio y sanitizo los utensilios y mi estación de trabajo con mi propio kit de limpieza, y dejo la cocina como la encontré. No lavo la vajilla de los comensales. Le envío por correo una foto de la cocina y me retiro.' },
      ],
    },
    {
      id: 'contratacion', icon: 'list', title: 'Política de contratación',
      items: [
        { i: 'card', t: 'Reserva y pago', d: 'La reserva se confirma con el pago anticipado, a través de Mercado Pago o por transferencia en dólares. Puede reservar con al menos 3 días de anticipación y hasta con 6 meses.' },
        { i: 'calendar', t: 'Un solo servicio por día', d: 'Atiendo a un único cliente por día, de modo que la fecha queda reservada en exclusiva para usted. El horario lo elige usted libremente.' },
        { i: 'drop', t: 'Alergias e intolerancias', d: 'Usted debe declarar al reservar todas las alergias e intolerancias de los comensales, mediante la lista de alergias del formulario. Sin esa información no puedo garantizar un menú seguro. Cada reserva queda registrada con el menú elegido y las alergias declaradas.' },
        { i: 'fridge', t: 'Cocina y utensilios', d: 'Utilizo la cocina y los utensilios de su hogar. Si no contara con ellos, le ruego que me lo informe antes de reservar.' },
        { i: 'car', t: 'Acceso al domicilio', d: 'Viajo en auto de aplicación (Uber o similar). Usted debe autorizar el ingreso del vehículo hasta la puerta de su casa. Si la política del barrio no lo permite, le ruego que me lo informe antes del servicio para coordinar el ingreso.' },
      ],
    },
    {
      id: 'cancelacion', icon: 'clock', title: 'Política de cancelación',
      items: [
        { i: 'clock', t: 'Puede cancelar cuando quiera', d: 'Puede cancelar el servicio en cualquier momento, incluso hasta una hora antes, escribiéndome a través de la web.' },
        { i: 'card', t: 'Sin reembolso', d: 'En caso de cancelación no se reembolsa el pago. Los productos se compran frescos para cada servicio, por lo que no pueden devolverse ni reutilizarse: se retiene su costo, junto con el valor del día reservado, que no pudo ofrecerse a otro cliente.' },
        { i: 'lock', t: 'Cancelación en el domicilio', d: 'Si llego al domicilio y el servicio se cancela, esa persona no será tenida en cuenta en una próxima contratación, ya que se trata de un servicio exclusivo.' },
      ],
    },
    {
      id: 'privacidad', icon: 'lock', title: 'Privacidad y confidencialidad',
      items: [
        { i: 'lock', t: 'Discreción', d: 'Trabajo por recomendación y garantizo la privacidad y la confidencialidad de cada hogar. No publico imágenes ni referencias de los domicilios donde trabajo.' },
        { i: 'mail', t: 'Comunicación por la web', d: 'Toda la comunicación entre usted y yo se realiza a través de esta web y del correo electrónico, de modo que quede registrada para ambos.' },
        { i: 'list', t: 'Uso de sus datos', d: 'Sus datos se utilizan únicamente para prestar el servicio y no se comparten con terceros, salvo el procesador de pagos (Mercado Pago).' },
      ],
    },
    {
      id: 'arrepentimiento', icon: 'mail', title: 'Revocación de la contratación',
      items: [
        { i: 'mail', t: 'Cómo solicitarla', d: 'Si contrató el servicio a través de esta web, puede solicitar la revocación dentro de los plazos que establece la ley de defensa del consumidor, desde el formulario de contacto, sin trámites previos. Responderé por correo electrónico.', link: '/#contact' },
      ],
    },
  ],
  faq: [
    { q: '¿Con cuánta anticipación debo reservar?', a: 'Con al menos 3 días de anticipación. Puede reservar hasta con 6 meses.' },
    { q: '¿A qué hora se realiza el servicio?', a: 'A la hora que usted elija. Atiendo a un único cliente por día, por lo que la fecha queda reservada para usted.' },
    { q: '¿Qué necesito tener en mi cocina?', a: 'Utilizo la cocina y los utensilios de su hogar. Traigo mis cuchillos y mi uniforme. Si le faltara equipamiento, avíseme antes de reservar.' },
    { q: '¿Quién compra los productos?', a: 'Yo, personalmente, para cada servicio, y los traslado en conservadoras con refrigerante sin cortar la cadena de frío.' },
    { q: '¿Cómo informo las alergias?', a: 'Al reservar, en la lista de alergias del formulario. Cada reserva queda registrada con el menú y las alergias declaradas.' },
    { q: '¿Cocina para niños?', a: 'Sí. Si indica que habrá niños, aparece el menú infantil en la reserva.' },
    { q: '¿Para cuántas personas?', a: 'Hasta 5 personas en el menú de temporada y hasta 20 en la cocina argentina típica.' },
    { q: '¿Sirve la mesa?', a: 'Sí. Cocino, emplato y sirvo cada plato a la hora pactada, y los postres quedan emplatados en su refrigerador. No lavo la vajilla de los comensales.' },
    { q: '¿Puedo cancelar?', a: 'Sí, en cualquier momento, incluso hasta una hora antes. No se reembolsa el pago: los productos se compran frescos para cada servicio y no pueden devolverse ni reutilizarse, y el día reservado no pudo ofrecerse a otro cliente.' },
    { q: '¿Cómo se paga?', a: 'La reserva se confirma con el pago anticipado a través de Mercado Pago.' },
  ],
  faqTitle: 'Preguntas frecuentes',
};

const en = {
  title: 'Information and policies',
  sub: 'How the service works, the terms of booking and answers to the most common questions.',
  links: { servicio: 'The service', contratacion: 'Booking terms', cancelacion: 'Cancellation', privacidad: 'Privacy', arrepentimiento: 'Withdrawal', faq: 'FAQ' },
  sections: [
    {
      id: 'servicio', icon: 'knife', title: 'How the service works, from arrival to departure',
      items: [
        { i: 'car', t: 'Arrival', d: 'I arrive at your home early enough for everything to be ready at the time you chose. I bring the ingredients, my knives and my work uniform.' },
        { i: 'fridge', t: 'Ingredients and cold chain', d: 'I buy the ingredients for your service myself and carry them separated by type, in cool boxes with ice packs, without breaking the cold chain. On arrival I keep them refrigerated until use.' },
        { i: 'pin', t: 'Checking the kitchen', d: 'I check the space and utensils in your kitchen, which I use throughout the service.' },
        { i: 'knife', t: 'Preparation and cooking', d: 'I prepare each dish in your kitchen, with fresh ingredients and my own preparations. I take into account the allergies and preferences you declared when booking.' },
        { i: 'hat', t: 'Plating and service', d: 'I cook, plate and serve each dish at the agreed time.' },
        { i: 'cake', t: 'Dessert', d: 'Desserts are plated and left in your fridge, ready to be served.' },
        { i: 'sparkle', t: 'Cleaning and departure', d: 'When I finish, I clean and sanitise the utensils and my work station with my own cleaning kit, and leave the kitchen as I found it. I do not wash the guests’ tableware. I email you a photo of the kitchen and leave.' },
      ],
    },
    {
      id: 'contratacion', icon: 'list', title: 'Booking terms',
      items: [
        { i: 'card', t: 'Booking and payment', d: 'Your booking is confirmed by advance payment, through Mercado Pago or by bank transfer in US dollars. You can book at least 3 days ahead and up to 6 months ahead.' },
        { i: 'calendar', t: 'One service per day', d: 'I serve a single client per day, so the date is reserved exclusively for you. You choose the time freely.' },
        { i: 'drop', t: 'Allergies and intolerances', d: 'When booking, you must declare every guest\'s allergies and intolerances using the allergen list in the form. Without this information I cannot guarantee a safe menu. Each booking is recorded with the chosen menu and the declared allergies.' },
        { i: 'fridge', t: 'Kitchen and utensils', d: 'I use the kitchen and utensils in your home. If you do not have them, please let me know before booking.' },
        { i: 'car', t: 'Access to your home', d: 'I travel by ride-hailing car (Uber or similar). You must authorise the vehicle to drive up to your front door. If the neighbourhood policy does not allow it, please let me know before the service so we can arrange the entry.' },
      ],
    },
    {
      id: 'cancelacion', icon: 'clock', title: 'Cancellation policy',
      items: [
        { i: 'clock', t: 'Cancel whenever you wish', d: 'You can cancel the service at any time, even up to one hour before, by writing to me through the website.' },
        { i: 'card', t: 'No refund', d: 'If you cancel, the payment is not refunded. The ingredients are bought fresh for each service, so they cannot be returned or reused: their cost is retained, together with the value of the day reserved for you, which could not be offered to another client.' },
        { i: 'lock', t: 'Cancellation at the address', d: 'If I arrive at your home and the service is cancelled, that client will not be considered for a future booking, as this is an exclusive service.' },
      ],
    },
    {
      id: 'privacidad', icon: 'lock', title: 'Privacy and confidentiality',
      items: [
        { i: 'lock', t: 'Discretion', d: 'I work by referral and guarantee the privacy and confidentiality of every home. I do not publish images or references of the homes where I work.' },
        { i: 'mail', t: 'Communication through the website', d: 'All communication between you and me takes place through this website and by email, so that it is recorded for both of us.' },
        { i: 'list', t: 'Use of your data', d: 'Your data is used only to provide the service and is not shared with third parties, except the payment processor (Mercado Pago).' },
      ],
    },
    {
      id: 'arrepentimiento', icon: 'mail', title: 'Withdrawal from the contract',
      items: [
        { i: 'mail', t: 'How to request it', d: 'If you booked the service through this website, you can request withdrawal within the periods set by consumer protection law, using the contact form, with no prior formalities. I will reply by email.', link: '/#contact' },
      ],
    },
  ],
  faq: [
    { q: 'How far ahead should I book?', a: 'At least 3 days ahead. You can book up to 6 months ahead.' },
    { q: 'What time is the service?', a: 'At the time you choose. I serve a single client per day, so the date is reserved for you.' },
    { q: 'What do I need in my kitchen?', a: 'I use the kitchen and utensils in your home. I bring my knives and my uniform. If you lack any equipment, tell me before booking.' },
    { q: 'Who buys the ingredients?', a: 'I do, personally, for each service, and I carry them in cool boxes with ice packs without breaking the cold chain.' },
    { q: 'How do I declare allergies?', a: 'When booking, in the allergen list of the form. Each booking is recorded with the menu and the declared allergies.' },
    { q: 'Do you cook for children?', a: 'Yes. If you indicate that children will be present, the children\'s menu appears in the booking.' },
    { q: 'For how many people?', a: 'Up to 5 people for the seasonal menu and up to 20 for traditional Argentine cooking.' },
    { q: 'Do you serve at the table?', a: 'Yes. I cook, plate and serve each dish at the agreed time, and desserts are plated in your fridge. I do not wash the guests’ tableware.' },
    { q: 'Can I cancel?', a: 'Yes, at any time, even up to one hour before. The payment is not refunded: the ingredients are bought fresh for each service and cannot be returned or reused, and the reserved day could not be offered to another client.' },
    { q: 'How do I pay?', a: 'The booking is confirmed by advance payment through Mercado Pago.' },
  ],
  faqTitle: 'Frequently asked questions',
};

const it = {
  title: 'Informazioni e condizioni',
  sub: 'Come funziona il servizio, le condizioni di prenotazione e le risposte alle domande più frequenti.',
  links: { servicio: 'Il servizio', contratacion: 'Prenotazione', cancelacion: 'Cancellazione', privacidad: 'Privacy', arrepentimiento: 'Recesso', faq: 'Domande frequenti' },
  sections: [
    {
      id: 'servicio', icon: 'knife', title: 'Come funziona il servizio, dall\'arrivo alla partenza',
      items: [
        { i: 'car', t: 'Arrivo', d: 'Arrivo al suo domicilio con il tempo necessario perché tutto sia pronto all\'ora da lei scelta. Porto gli ingredienti, i miei coltelli e la mia divisa da lavoro.' },
        { i: 'fridge', t: 'Ingredienti e catena del freddo', d: 'Acquisto personalmente gli ingredienti del servizio e li trasporto separati per tipo, in borse frigo con ghiaccio, senza interrompere la catena del freddo. All\'arrivo li conservo in frigorifero fino all\'uso.' },
        { i: 'pin', t: 'Verifica della cucina', d: 'Controllo lo spazio e gli utensili della sua cucina, che utilizzo per tutto il servizio.' },
        { i: 'knife', t: 'Preparazione e cottura', d: 'Preparo ogni piatto nella sua cucina, con ingredienti freschi e preparazioni proprie. Tengo conto delle allergie e delle preferenze che ha dichiarato al momento della prenotazione.' },
        { i: 'hat', t: 'Impiattamento e servizio', d: 'Cucino, impiatto e servo ogni piatto all\'ora concordata.' },
        { i: 'cake', t: 'Dolce', d: 'I dolci restano impiattati nel suo frigorifero, pronti per essere serviti.' },
        { i: 'sparkle', t: 'Pulizia e partenza', d: 'Al termine pulisco e igienizzo gli utensili e la mia postazione di lavoro con il mio kit di pulizia, e lascio la cucina come l\'ho trovata. Non lavo le stoviglie degli ospiti. Le invio via e-mail una foto della cucina e me ne vado.' },
      ],
    },
    {
      id: 'contratacion', icon: 'list', title: 'Condizioni di prenotazione',
      items: [
        { i: 'card', t: 'Prenotazione e pagamento', d: 'La prenotazione è confermata con il pagamento anticipato, tramite Mercado Pago o con bonifico in dollari. Può prenotare con almeno 3 giorni di anticipo e fino a 6 mesi.' },
        { i: 'calendar', t: 'Un solo servizio al giorno', d: 'Servo un solo cliente al giorno, quindi la data resta riservata in esclusiva per lei. L\'orario lo sceglie liberamente.' },
        { i: 'drop', t: 'Allergie e intolleranze', d: 'Al momento della prenotazione deve dichiarare tutte le allergie e intolleranze degli ospiti, tramite l\'elenco degli allergeni del modulo. Senza queste informazioni non posso garantire un menù sicuro. Ogni prenotazione viene registrata con il menù scelto e le allergie dichiarate.' },
        { i: 'fridge', t: 'Cucina e utensili', d: 'Utilizzo la cucina e gli utensili di casa sua. Se non ne dispone, la prego di informarmi prima di prenotare.' },
        { i: 'car', t: 'Accesso all\'abitazione', d: 'Viaggio con un\'auto a chiamata (Uber o simili). Deve autorizzare l\'ingresso del veicolo fino alla porta di casa. Se la politica del quartiere non lo consente, la prego di informarmi prima del servizio per concordare l\'ingresso.' },
      ],
    },
    {
      id: 'cancelacion', icon: 'clock', title: 'Condizioni di cancellazione',
      items: [
        { i: 'clock', t: 'Può cancellare quando vuole', d: 'Può cancellare il servizio in qualsiasi momento, anche fino a un\'ora prima, scrivendomi tramite il sito.' },
        { i: 'card', t: 'Nessun rimborso', d: 'In caso di cancellazione il pagamento non viene rimborsato. Gli ingredienti sono acquistati freschi per ogni servizio, quindi non possono essere restituiti né riutilizzati: se ne trattiene il costo, insieme al valore del giorno riservato, che non ho potuto offrire a un altro cliente.' },
        { i: 'lock', t: 'Cancellazione al domicilio', d: 'Se arrivo al domicilio e il servizio viene cancellato, quel cliente non sarà preso in considerazione per una prossima prenotazione, trattandosi di un servizio esclusivo.' },
      ],
    },
    {
      id: 'privacidad', icon: 'lock', title: 'Privacy e riservatezza',
      items: [
        { i: 'lock', t: 'Discrezione', d: 'Lavoro su raccomandazione e garantisco la privacy e la riservatezza di ogni casa. Non pubblico immagini né riferimenti dei domicili in cui lavoro.' },
        { i: 'mail', t: 'Comunicazione tramite il sito', d: 'Tutta la comunicazione tra lei e me avviene tramite questo sito e per e-mail, in modo che resti registrata per entrambi.' },
        { i: 'list', t: 'Uso dei suoi dati', d: 'I suoi dati sono utilizzati solo per fornire il servizio e non sono condivisi con terzi, ad eccezione del gestore dei pagamenti (Mercado Pago).' },
      ],
    },
    {
      id: 'arrepentimiento', icon: 'mail', title: 'Recesso dal contratto',
      items: [
        { i: 'mail', t: 'Come richiederlo', d: 'Se ha contrattato il servizio tramite questo sito, può richiedere il recesso entro i termini previsti dalla legge a tutela dei consumatori, dal modulo di contatto, senza formalità preventive. Risponderò via e-mail.', link: '/#contact' },
      ],
    },
  ],
  faq: [
    { q: 'Con quanto anticipo devo prenotare?', a: 'Con almeno 3 giorni di anticipo. Può prenotare fino a 6 mesi prima.' },
    { q: 'A che ora si svolge il servizio?', a: 'All\'ora che sceglie lei. Servo un solo cliente al giorno, quindi la data resta riservata per lei.' },
    { q: 'Cosa devo avere nella mia cucina?', a: 'Utilizzo la cucina e gli utensili di casa sua. Porto i miei coltelli e la mia divisa. Se manca qualche attrezzatura, me lo comunichi prima di prenotare.' },
    { q: 'Chi acquista gli ingredienti?', a: 'Io, personalmente, per ogni servizio, e li trasporto in borse frigo con ghiaccio senza interrompere la catena del freddo.' },
    { q: 'Come comunico le allergie?', a: 'Al momento della prenotazione, nell\'elenco degli allergeni del modulo. Ogni prenotazione viene registrata con il menù e le allergie dichiarate.' },
    { q: 'Cucina per i bambini?', a: 'Sì. Se indica che ci saranno bambini, nella prenotazione compare il menù per bambini.' },
    { q: 'Per quante persone?', a: 'Fino a 5 persone nel menù di stagione e fino a 20 nella cucina argentina tipica.' },
    { q: 'Serve a tavola?', a: 'Sì. Cucino, impiatto e servo ogni piatto all\'ora concordata, e i dolci restano impiattati nel suo frigorifero. Non lavo le stoviglie degli ospiti.' },
    { q: 'Posso cancellare?', a: 'Sì, in qualsiasi momento, anche fino a un\'ora prima. Il pagamento non viene rimborsato: gli ingredienti sono acquistati freschi per ogni servizio e non possono essere restituiti né riutilizzati, e il giorno riservato non ha potuto essere offerto a un altro cliente.' },
    { q: 'Come si paga?', a: 'La prenotazione è confermata con il pagamento anticipato tramite Mercado Pago.' },
  ],
  faqTitle: 'Domande frequenti',
};

export const INFO = { es, en, it };
export const INFO_LINKS = ['servicio', 'contratacion', 'cancelacion', 'privacidad', 'arrepentimiento', 'faq'];
