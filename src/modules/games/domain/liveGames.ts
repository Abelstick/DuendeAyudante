/**
 * Juegos «en vivo»: se juegan de pie, con cosas de la casa. La app hace de árbitro:
 * explica, toma el tiempo, da las órdenes o la música, y suma los puntos.
 */
export type LiveTag = 'vasos' | 'globos' | 'bolitas' | 'casi-nada' | 'chiquitos';

export const LIVE_TAGS: Record<LiveTag, string> = {
  vasos: '🥤 Con vasos',
  globos: '🎈 Con globos',
  bolitas: '🟡 Con bolitas',
  'casi-nada': '✨ Casi sin materiales',
  chiquitos: '🧒 Para chiquitos',
};

/** Cosas por conseguir. Lo que se gasta se suma entre juegos; lo demás se reutiliza. */
export const MATERIALS = {
  vasos: { label: 'vasos de plástico o cartón', used: false },
  globos: { label: 'globos', used: true },
  esferas: { label: 'esferas navideñas que no se rompan', used: false },
  aros: { label: 'aros (o círculos marcados con cinta)', used: false },
  vendas: { label: 'vendas o chalinas para los ojos', used: false },
  hojas: { label: 'hojas de papel', used: true },
  lapices: { label: 'lápices o plumones', used: false },
  galletas: { label: 'galletas', used: true },
  papelHigienico: { label: 'rollos de papel higiénico', used: true },
  cucharas: { label: 'cucharas', used: false },
  algodon: { label: 'bolitas de algodón', used: true },
  tazones: { label: 'tazones', used: false },
  bolitas: { label: 'bolitas livianas (las amarillas que vienen con los vasos, ping-pong o papel)', used: false },
  cajas: { label: 'cajas vacías de pañuelos con cinta para la cintura', used: false },
  regalo: { label: 'regalo sorpresa envuelto', used: true },
  papelRegalo: { label: 'pliegos de papel de regalo', used: true },
  cajitas: { label: 'cajitas para envolver', used: false },
  cinta: { label: 'rollo de cinta adhesiva', used: false },
  sillas: { label: 'sillas', used: false },
} as const;

export type MaterialId = keyof typeof MATERIALS;

export type LiveTool = 'carols' | 'orders' | 'drawing' | 'nose' | 'music';

/**
 * Cómo se gana:
 *  · race  → gana quien termina en menos tiempo.
 *  · count → gana quien logra más en `seconds` segundos.
 *  · pick  → lo decide la gente (eliminación, o quien adivina).
 */
export type LiveScoring = { mode: 'race' } | { mode: 'count'; seconds: number; unit: string } | { mode: 'pick' };

export interface LiveGame {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  people: string;
  tags: LiveTag[];
  /** Cantidades para dos equipos. */
  materials: [MaterialId, number][];
  how: string[];
  win: string;
  care?: string;
  scoring: LiveScoring;
  tool?: LiveTool;
}

const BALLOON_CARE = 'Los globos y sus pedazos pueden atorar a los más pequeños: recójanlos apenas revienten.';
const BALL_CARE = 'Las bolitas chicas pueden atorar a los más pequeños: recójanlas al terminar.';

export const LIVE_GAMES: LiveGame[] = [
  {
    id: 'villancico',
    name: 'Adivina el villancico',
    emoji: '🎶',
    tagline: 'Suenan 3 segundos. ¿Quién lo reconoce primero?',
    people: 'Desde 2 personas',
    tags: ['casi-nada'],
    materials: [],
    how: ['Suban el volumen del teléfono.', 'Suenan solo 3 segundos de un villancico.', 'Quien lo sepa levanta la mano. Si nadie sabe, escuchen un poco más.', 'En «Tararear», una persona ve el título y lo tararea sin decir la letra.'],
    win: 'Cada villancico adivinado vale 1 punto.',
    scoring: { mode: 'pick' },
    tool: 'carols',
  },
  {
    id: 'duelo-vaso',
    name: 'El duelo del vaso',
    emoji: '🥤',
    tagline: 'Cabeza… hombros… rodillas… ¡VASO! Gana el más rápido.',
    people: 'Desde 2 personas, en parejas',
    tags: ['vasos', 'casi-nada', 'chiquitos'],
    materials: [['vasos', 6]],
    how: ['Hagan dos filas, frente a frente, con un vaso en medio de cada pareja.', 'La app da órdenes: todos se tocan esa parte del cuerpo.', 'Cuando grite «¡vaso!», cada quien intenta agarrar el suyo antes que su pareja.', 'Quien pierde sale, y los ganadores forman nuevas parejas.'],
    win: 'Gana la última persona que quede en pie.',
    scoring: { mode: 'pick' },
    tool: 'orders',
  },
  {
    id: 'duelo-aire',
    name: 'Duelo de viento',
    emoji: '🌬️',
    tagline: 'Un vaso en medio de la mesa. Bótalo por el lado rival con el aire de tu globo.',
    people: 'De a 2, frente a frente',
    tags: ['vasos', 'globos'],
    materials: [['globos', 4], ['vasos', 2]],
    how: ['Pónganse en los dos extremos de una mesa, cada quien con su globo. El vaso va boca abajo, justo en medio.', 'A la señal, inflen el globo y suelten el aire contra el vaso para empujarlo.', 'Vuelvan a inflar las veces que haga falta. No vale soplar con la boca ni tocar el vaso.', 'Si el vaso cae por un costado, vuelve al centro.'],
    win: 'Gana quien bote el vaso por el extremo de su rival.',
    care: `Un globo por persona, no lo compartan. ${BALLOON_CARE}`,
    scoring: { mode: 'pick' },
  },
  {
    id: 'carrera-vasos',
    name: 'Carrera de vasos al aro',
    emoji: '⭕',
    tagline: 'Lleva todos tus vasos al aro, uno por uno, antes que el otro.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'chiquitos'],
    materials: [['vasos', 20], ['aros', 2]],
    how: ['Hagan dos filas de 10 vasos en el piso, si se puede de colores distintos.', 'Pongan un aro al inicio de cada fila.', 'A la señal, cada quien lleva sus vasos al aro, de uno en uno.', 'Todos los vasos deben quedar parados dentro del aro.'],
    win: 'Gana quien junte primero todos sus vasos.',
    care: 'Despejen el piso y jueguen con zapatos o descalzos, no en medias: resbalan.',
    scoring: { mode: 'race' },
  },
  {
    id: 'globo-grua',
    name: 'El globo grúa',
    emoji: '🏗️',
    tagline: 'Infla el globo dentro del vaso, levántalo y llévalo al otro lado.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'globos'],
    materials: [['globos', 4], ['vasos', 16]],
    how: ['Pongan 8 vasos boca arriba por equipo en una mesa, y otra mesa al frente.', 'Mete el globo en un vaso e ínflalo ahí dentro hasta que quede sujeto.', 'Sin tocar el vaso con las manos, llévalo a la otra mesa y suelta el aire.', 'Vuelve por el siguiente. Si el vaso se cae, regresa a la mesa de inicio.'],
    win: 'Gana el equipo que traslade más vasos en 1 minuto.',
    care: `Un globo por persona, no lo compartan. ${BALLOON_CARE}`,
    scoring: { mode: 'count', seconds: 60, unit: 'vasos' },
  },
  {
    id: 'torre-vasos',
    name: 'Torre de vasos con esfera',
    emoji: '🗼',
    tagline: 'Una torre con base de 4 vasos y una esfera en la punta.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'chiquitos'],
    materials: [['vasos', 20], ['esferas', 2]],
    how: ['Cada equipo recibe 10 vasos y una esfera.', 'Armen la torre con pisos de 4, 3, 2 y 1 vaso.', 'Coloquen la esfera en la punta.', 'Debe quedar en pie 3 segundos sin que nadie la toque.'],
    win: 'Gana la primera torre completa con su esfera.',
    scoring: { mode: 'race' },
  },
  {
    id: 'desafio-globo',
    name: 'Desafío del globo',
    emoji: '🎈',
    tagline: 'Junta los vasos de la mesa sin dejar caer el globo. ¡30 segundos!',
    people: 'Desde 2 personas',
    tags: ['vasos', 'globos', 'chiquitos'],
    materials: [['globos', 2], ['vasos', 20]],
    how: ['Repartan 10 vasos por equipo sobre una mesa.', 'Lanza el globo al aire y mantenlo arriba a golpecitos.', 'Mientras tanto, ve apilando los vasos uno dentro de otro.', 'Si el globo toca el piso o la mesa, se acaba tu turno.'],
    win: 'Gana quien apile más vasos en 30 segundos.',
    care: BALLOON_CARE,
    scoring: { mode: 'count', seconds: 30, unit: 'vasos' },
  },
  {
    id: 'telefono-malogrado',
    name: 'Teléfono malogrado dibujado',
    emoji: '✏️',
    tagline: 'El dibujo viaja de espalda en espalda. ¿Llegará igual?',
    people: 'Dos filas de 4 a 6 personas',
    tags: ['casi-nada'],
    materials: [['hojas', 6], ['lapices', 2]],
    how: ['Cada equipo se sienta en fila, mirando hacia adelante. El primero tiene hoja y lápiz.', 'Solo la última persona de cada fila ve la figura secreta.', 'Sin hablar, la dibuja con el dedo en la espalda de quien está delante.', 'Cada uno repite lo que sintió, hasta que el primero lo dibuja en la hoja.'],
    win: 'Gana el equipo que termine primero con el dibujo bien hecho.',
    scoring: { mode: 'race' },
    tool: 'drawing',
  },
  {
    id: 'no-veo',
    name: 'No veo pero escucho',
    emoji: '🙈',
    tagline: 'Con los ojos vendados, revienta el globo siguiendo la voz de tu pareja.',
    people: 'Parejas, desde 4 personas',
    tags: ['globos'],
    materials: [['globos', 4], ['vendas', 2]],
    how: ['Una persona se venda los ojos y la otra será su guía.', 'Pongan un globo inflado en el piso, a unos pasos.', 'El guía solo puede hablar: «derecha», «adelante», «¡pisa!».', 'Marquen el tiempo hasta que reviente.'],
    win: 'Gana la pareja que lo reviente en menos tiempo.',
    care: `Quiten muebles y cables del camino, y que alguien acompañe de cerca a quien va vendado. ${BALLOON_CARE}`,
    scoring: { mode: 'race' },
  },
  {
    id: 'nariz-reno',
    name: 'Ponle la nariz al reno',
    emoji: '🦌',
    tagline: 'A ciegas y mareado: ¿quién deja la nariz más cerca?',
    people: 'Desde 2 personas',
    tags: ['casi-nada', 'chiquitos'],
    materials: [],
    how: ['En la app: mira bien dónde va la nariz. La pantalla se oscurece; da una vuelta y toca donde crees que va.', 'En la pared: peguen un dibujo grande de un reno y preparen una nariz de papel con el nombre de cada uno.', 'Con los ojos vendados, cada quien da una vuelta y pega su nariz.'],
    win: 'Gana quien quede más cerca del lugar correcto.',
    scoring: { mode: 'pick' },
    tool: 'nose',
  },
  {
    id: 'regalo-caliente',
    name: 'El regalo caliente',
    emoji: '🎁',
    tagline: 'El regalo pasa de mano en mano hasta que se corta la música.',
    people: 'Desde 4 personas, en ronda',
    tags: ['casi-nada', 'chiquitos'],
    materials: [['regalo', 1]],
    how: ['Siéntense en ronda y pasen el regalo mientras suena la música.', 'Cuando se corte, quien tenga el regalo sale o cumple un reto.', 'También sirve para jugar a las sillas o a las estatuas de nieve.'],
    win: 'El último que quede se lleva el regalo.',
    scoring: { mode: 'pick' },
    tool: 'music',
  },
  {
    id: 'munecos-papel',
    name: 'Muñecos de nieve humanos',
    emoji: '⛄',
    tagline: 'Envuelvan a alguien del equipo con papel hasta que parezca de nieve.',
    people: 'Equipos de 2 a 4 personas',
    tags: ['chiquitos'],
    materials: [['papelHigienico', 4]],
    how: ['Cada equipo elige a su muñeco de nieve.', 'A la señal, lo envuelven con papel higiénico.', 'Pueden sumarle chalina, gorro o nariz.', 'Al terminar el tiempo, todos votan por el mejor. ¡No olviden la foto!'],
    win: 'Gana el muñeco más aplaudido.',
    care: 'No cubran la nariz ni la boca, y manténganse lejos de velas y fuegos artificiales.',
    scoring: { mode: 'count', seconds: 120, unit: 'aplausos (del 0 al 10)' },
  },
  {
    id: 'galleta-cara',
    name: 'La galleta equilibrista',
    emoji: '🍪',
    tagline: 'De la frente a la boca, sin usar las manos.',
    people: 'Desde 2 personas',
    tags: ['casi-nada', 'chiquitos'],
    materials: [['galletas', 8]],
    how: ['Inclina la cabeza y ponte una galleta en la frente.', 'Moviendo solo la cara, llévala hasta la boca.', 'Si se cae, empieza de nuevo.'],
    win: 'Gana quien se la coma primero.',
    care: 'Pregunten antes por alergias. Los más pequeños, siempre con un adulto al lado.',
    scoring: { mode: 'race' },
  },
  {
    id: 'encesta-nieve',
    name: 'Encesta la nieve',
    emoji: '🏀',
    tagline: 'Que cada bolita de nieve caiga dentro de un vaso.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'bolitas', 'chiquitos'],
    materials: [['vasos', 12], ['bolitas', 10]],
    how: ['Pongan 6 vasos juntos por equipo, a unos 2 metros.', 'Lanza las bolitas una por una.', 'Recojan rápido las que caen afuera: se pueden volver a lanzar.'],
    win: 'Gana quien enceste más en 1 minuto.',
    scoring: { mode: 'count', seconds: 60, unit: 'bolitas' },
  },
  {
    id: 'nieve-ciegas',
    name: 'Nieve a ciegas',
    emoji: '🥄',
    tagline: 'Recoge nieve con una cuchara… sin ver nada.',
    people: 'Desde 2 personas',
    tags: ['casi-nada', 'chiquitos'],
    materials: [['algodon', 40], ['cucharas', 2], ['tazones', 4], ['vendas', 2]],
    how: ['Pongan 20 bolitas de algodón en un tazón y otro vacío al lado.', 'Con los ojos vendados, pasa el algodón de un tazón al otro usando la cuchara.', 'La otra mano va en la espalda. El algodón no pesa: ¡no sabrás si llevas algo!'],
    win: 'Gana quien pase más bolitas en 30 segundos.',
    scoring: { mode: 'count', seconds: 30, unit: 'bolitas' },
  },
  {
    id: 'esfera-cuchara',
    name: 'Relevo de la esfera',
    emoji: '🔴',
    tagline: 'Lleva la esfera en una cuchara y pásala sin que se caiga.',
    people: 'Equipos de 2 o más',
    tags: ['chiquitos'],
    materials: [['cucharas', 2], ['esferas', 2]],
    how: ['Marquen una salida y una llegada.', 'Lleva la esfera en la cuchara hasta la llegada y regresa.', 'Pásasela al siguiente de tu equipo.', 'Si se cae, vuelves a la salida.'],
    win: 'Gana el equipo que termine primero su relevo.',
    care: 'Usen esferas de plástico: las de vidrio se rompen y cortan.',
    scoring: { mode: 'race' },
  },
  {
    id: 'pinguinos',
    name: 'Carrera de pingüinos',
    emoji: '🐧',
    tagline: 'Corre con un globo entre las rodillas. ¡Sin reírte!',
    people: 'Equipos de 2 o más',
    tags: ['globos', 'chiquitos'],
    materials: [['globos', 4]],
    how: ['Ponte un globo inflado entre las rodillas.', 'Ve caminando como pingüino hasta la llegada y regresa.', 'Pasa el globo al siguiente de tu equipo.', 'Si se cae o lo tocas con las manos, vuelves a la salida.'],
    win: 'Gana el equipo que termine primero.',
    care: BALLOON_CARE,
    scoring: { mode: 'race' },
  },
  {
    id: 'sacude-caja',
    name: 'Sacude la caja',
    emoji: '🕺',
    tagline: 'Una caja en la cintura, bolitas adentro y mucho baile.',
    people: 'Desde 2 personas',
    tags: ['bolitas', 'chiquitos'],
    materials: [['cajas', 2], ['bolitas', 16]],
    how: ['Amarren la caja a la cintura, por atrás, con la abertura hacia afuera.', 'Metan 8 bolitas en cada caja.', 'A la señal, a saltar y sacudirse. ¡Sin usar las manos!'],
    win: 'Gana quien saque más bolitas en 1 minuto.',
    scoring: { mode: 'count', seconds: 60, unit: 'bolitas' },
  },
  {
    id: 'soplo-globo',
    name: 'Viento del Polo Norte',
    emoji: '💨',
    tagline: 'Bota los vasos solo con el aire de tu globo.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'globos'],
    materials: [['globos', 4], ['vasos', 20]],
    how: ['Pongan 10 vasos en fila al borde de una mesa, por equipo.', 'Infla el globo y suelta el aire apuntando a los vasos.', 'Vuelve a inflarlo las veces que haga falta. No vale soplar con la boca.'],
    win: 'Gana quien bote primero todos sus vasos.',
    care: `Un globo por persona. ${BALLOON_CARE}`,
    scoring: { mode: 'race' },
  },
  {
    id: 'regalo-dos-manos',
    name: 'Envuélvelo a medias',
    emoji: '🎀',
    tagline: 'Dos personas, una mano cada una, un regalo por envolver.',
    people: 'Parejas, desde 4 personas',
    tags: [],
    materials: [['cajitas', 2], ['papelRegalo', 2], ['cinta', 2]],
    how: ['Las parejas se ponen lado a lado, abrazadas por la espalda.', 'Cada quien usa solo su mano libre.', 'Envuelvan la caja completa, con cinta incluida.'],
    win: 'Gana la pareja que termine primero sin dejar huecos.',
    care: 'Si usan tijeras, corten el papel antes de empezar.',
    scoring: { mode: 'race' },
  },
  {
    id: 'globos-pies',
    name: 'Pisa globos',
    emoji: '👟',
    tagline: 'Protege tu globo y revienta los de los demás.',
    people: 'Desde 4 personas',
    tags: ['globos'],
    materials: [['globos', 10], ['cinta', 1]],
    how: ['Cada quien se amarra un globo al tobillo con cinta o pabilo.', 'A la señal, intenta pisar los globos ajenos y cuidar el tuyo.', 'Si revienta el tuyo, sales. No vale empujar.'],
    win: 'Gana el último globo entero.',
    care: `Jueguen con zapatos de suela plana, en un lugar amplio. ${BALLOON_CARE}`,
    scoring: { mode: 'pick' },
  },
  {
    id: 'bota-bolitas',
    name: 'Tormenta de bolitas',
    emoji: '🌪️',
    tagline: 'Bota las bolitas con el aire del globo y apila tus vasos.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'globos', 'bolitas'],
    materials: [['globos', 4], ['vasos', 12], ['bolitas', 12]],
    how: ['Cada quien pone 6 vasos boca abajo, con una bolita encima de cada uno.', 'Infla tu globo y suelta el aire para botar las bolitas. No vale soplar con la boca.', 'Si se cae un vaso, párenlo y sigan.', 'Cuando no quede ninguna bolita, apila los 6 vasos.'],
    win: 'Gana la primera persona con sus vasos apilados.',
    care: `Un globo por persona. ${BALLOON_CARE}`,
    scoring: { mode: 'race' },
  },
  {
    id: 'torre-globo',
    name: 'Torre inflable',
    emoji: '🏰',
    tagline: 'Apila los vasos usando solo un globo inflado adentro.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'globos'],
    materials: [['globos', 4], ['vasos', 10]],
    how: ['Cada quien pone 5 vasos boca arriba sobre la mesa.', 'Mete el globo en un vaso e ínflalo hasta que quede sujeto.', 'Levanta el vaso con el globo y ponlo sobre otro. No toques los vasos con las manos.', 'Suelta el aire y sigue con el siguiente.'],
    win: 'Gana quien apile primero sus 5 vasos.',
    care: `Un globo por persona. ${BALLOON_CARE}`,
    scoring: { mode: 'race' },
  },
  {
    id: 'tren-globos',
    name: 'El tren de globos',
    emoji: '🚂',
    tagline: 'Todo el equipo en fila, con un globo entre cada persona.',
    people: 'Dos equipos de 3 o más',
    tags: ['globos', 'chiquitos'],
    materials: [['globos', 8]],
    how: ['Cada equipo hace una fila y sostiene un globo entre la espalda de uno y la barriga del siguiente.', 'Sin usar las manos, caminen juntos hasta la llegada.', 'Si un globo se cae o revienta, el tren vuelve a la salida.'],
    win: 'Gana el tren que llegue primero con todos sus globos.',
    care: `Despejen el camino. ${BALLOON_CARE}`,
    scoring: { mode: 'race' },
  },
  {
    id: 'rio-vasos',
    name: 'Cruza el río',
    emoji: '🌊',
    tagline: 'Sopla la bolita para que salte de vaso en vaso.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'bolitas', 'chiquitos'],
    materials: [['vasos', 12], ['bolitas', 2]],
    how: ['Cada quien pone 6 vasos en fila, bien juntos y llenos de agua hasta el borde.', 'La bolita flota en el primer vaso.', 'Sopla para que salte al siguiente, hasta llegar al último. ¡Sin manos!', 'Si se cae, vuelve al primer vaso.'],
    win: 'Gana la primera bolita en llegar al último vaso.',
    care: `Sequen el agua que caiga al piso para no resbalar. ${BALL_CARE}`,
    scoring: { mode: 'race' },
  },
  {
    id: 'pica-bolita',
    name: 'Pica y encesta',
    emoji: '🟡',
    tagline: 'La bolita pica una vez en la mesa… ¡y al vaso!',
    people: 'Desde 2 personas',
    tags: ['vasos', 'bolitas'],
    materials: [['vasos', 12], ['bolitas', 10]],
    how: ['Pongan 6 vasos juntos por equipo en un extremo de la mesa y párense en el otro.', 'Lanza la bolita para que pique una vez en la mesa y caiga en un vaso.', 'Si entra sin picar, no vale.', 'Si sus bolitas no rebotan, láncenlas directo desde más lejos.'],
    win: 'Gana quien enceste más bolitas en 1 minuto.',
    care: BALL_CARE,
    scoring: { mode: 'count', seconds: 60, unit: 'bolitas' },
  },
  {
    id: 'voltea-bolita',
    name: 'Voltea y atrapa',
    emoji: '🔄',
    tagline: 'Voltea el vaso y que la bolita de encima caiga adentro.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'bolitas', 'chiquitos'],
    materials: [['vasos', 12], ['bolitas', 12]],
    how: ['Cada equipo pone 6 vasos boca abajo en fila, con una bolita encima de cada uno.', 'Con una sola mano, voltea el vaso para que la bolita caiga adentro.', 'Si se cae, ponla de nuevo encima y vuelve a intentar.', 'En equipo: cada persona voltea dos y pasa el turno.'],
    win: 'Gana el equipo que tenga primero sus 6 bolitas adentro.',
    care: BALL_CARE,
    scoring: { mode: 'race' },
  },
  {
    id: 'atrapa-bolita',
    name: 'Lluvia de bolitas',
    emoji: '☄️',
    tagline: 'Tu pareja lanza y tú atrapas en el aire con un vaso.',
    people: 'Parejas, desde 4 personas',
    tags: ['vasos', 'bolitas', 'chiquitos'],
    materials: [['vasos', 2], ['bolitas', 20]],
    how: ['En cada pareja, una persona lanza y la otra tiene un vaso.', 'Pónganse a unos 2 metros.', 'Atrapa las bolitas en el aire con el vaso. No vale usar la otra mano.', 'Las que caen al piso se pueden volver a lanzar.'],
    win: 'Gana la pareja que atrape más bolitas en 1 minuto.',
    care: BALL_CARE,
    scoring: { mode: 'count', seconds: 60, unit: 'bolitas' },
  },
  {
    id: 'tres-raya',
    name: 'Tres en raya con vasos',
    emoji: '#️⃣',
    tagline: 'Voltea tu vaso en el aire para ganar un casillero.',
    people: 'Dos equipos de 1 o más',
    tags: ['vasos'],
    materials: [['vasos', 10], ['cinta', 1]],
    how: ['Marquen con cinta un cuadro de 3 × 3 en la mesa. Cada equipo usa 5 vasos de un color o con una marca.', 'Pon tu vaso boca arriba, un poco salido del borde de la mesa.', 'Dale un toquecito por debajo para que dé la vuelta y caiga boca abajo.', 'Si lo logras, ponlo en un casillero libre. Los dos equipos juegan a la vez.'],
    win: 'Gana el equipo que haga tres en línea.',
    scoring: { mode: 'pick' },
  },
  {
    id: 'vaso-viajero',
    name: 'El vaso viajero',
    emoji: '🛗',
    tagline: 'El vaso de color baja toda la columna y vuelve arriba.',
    people: 'Desde 2 personas',
    tags: ['vasos', 'chiquitos'],
    materials: [['vasos', 20]],
    how: ['Cada quien tiene una columna de 10 vasos, uno dentro de otro. El de arriba es de otro color o lleva una marca.', 'Toma la columna con una mano y, con la otra, pasa el vaso de arriba hacia abajo.', 'Cambia de mano en cada vaso, lo más rápido que puedas.'],
    win: 'Gana quien logre primero que el vaso marcado vuelva arriba.',
    scoring: { mode: 'race' },
  },
];

/** Puntos por ganar un juego en vivo (en mímica y trivia cada acierto vale 1). */
export const LIVE_WIN_POINTS = 3;

/** Suma lo que hace falta para varios juegos: lo que se gasta se acumula; lo demás se reutiliza. */
export function shoppingList(games: LiveGame[]): { id: MaterialId; label: string; quantity: number }[] {
  const totals = new Map<MaterialId, number>();
  for (const [id, quantity] of games.flatMap((g) => g.materials)) {
    const before = totals.get(id) ?? 0;
    totals.set(id, MATERIALS[id].used ? before + quantity : Math.max(before, quantity));
  }
  return [...totals].map(([id, quantity]) => ({ id, label: MATERIALS[id].label, quantity }));
}

/** Mensaje para el grupo de la familia: qué se juega y qué hay que llevar. */
export function programMessage(games: LiveGame[]): string {
  const list = shoppingList(games);
  return [
    '🎄 *Juegos para esta Navidad*',
    '',
    ...games.map((g, i) => `${i + 1}. ${g.emoji} ${g.name}`),
    ...(list.length > 0 ? ['', '🧺 *Necesitamos (para dos equipos):*', ...list.map((m) => `• ${m.quantity} ${m.label}`), '', '¿Quién lleva qué? 🙌'] : []),
  ].join('\n');
}

/**
 * Ganadores según el resultado de cada equipo; varios si empatan. Quien no tiene
 * resultado no gana, y con cero logros nadie gana.
 */
export function bestOf(results: Record<string, number | undefined>, mode: 'lowest' | 'highest'): string[] {
  const valid = Object.entries(results).filter((e): e is [string, number] => e[1] !== undefined && (mode === 'lowest' || e[1] > 0));
  if (valid.length === 0) return [];
  const values = valid.map(([, v]) => v);
  const best = mode === 'lowest' ? Math.min(...values) : Math.max(...values);
  return valid.filter(([, v]) => v === best).map(([id]) => id);
}

export const BODY_ORDERS = ['Cabeza', 'Hombros', 'Rodillas', 'Pies', 'Nariz', 'Orejas', 'Cintura', 'Codos'];

/** De 4 a 10 órdenes, sin repetir dos seguidas: nadie sabe cuándo llega el «¡vaso!». */
export function makeOrders(random: () => number = Math.random): string[] {
  const count = 4 + Math.floor(random() * 7);
  const orders: string[] = [];
  while (orders.length < count) {
    const options = BODY_ORDERS.filter((o) => o !== orders.at(-1));
    orders.push(options[Math.floor(random() * options.length)]!);
  }
  return orders;
}

/** Figuras fáciles de trazar con el dedo en una espalda. */
export const DRAWINGS: { emoji: string; name: string }[] = [
  { emoji: '⭐', name: 'Estrella' },
  { emoji: '🎄', name: 'Árbol de Navidad' },
  { emoji: '⛄', name: 'Muñeco de nieve' },
  { emoji: '🔔', name: 'Campana' },
  { emoji: '🎁', name: 'Regalo' },
  { emoji: '🌙', name: 'Luna' },
  { emoji: '❤️', name: 'Corazón' },
  { emoji: '🏠', name: 'Casa' },
  { emoji: '🐟', name: 'Pez' },
  { emoji: '☂️', name: 'Paraguas' },
  { emoji: '🌵', name: 'Cactus' },
  { emoji: '⛵', name: 'Velero' },
  { emoji: '🍦', name: 'Helado' },
  { emoji: '🕯️', name: 'Vela' },
  { emoji: '🌷', name: 'Flor' },
  { emoji: '👑', name: 'Corona' },
];
