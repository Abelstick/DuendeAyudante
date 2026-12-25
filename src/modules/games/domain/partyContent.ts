/** Contenido de los juegos: palabras, preguntas, figuras y retos. Todo apto para la familia. */

export interface WordPack {
  id: string;
  label: string;
  emoji: string;
  words: string[];
}

const NAVIDAD: WordPack = {
  id: 'navidad',
  label: 'Navidad',
  emoji: '🎄',
  words: [
    'Papá Noel', 'Reno', 'Trineo', 'Muñeco de nieve', 'Árbol de Navidad', 'Panetón', 'Pavo al horno', 'Chocolate caliente',
    'Villancico', 'Duende', 'Estrella de Belén', 'Reyes Magos', 'Nacimiento', 'Pastor', 'Ángel', 'Campana',
    'Vela', 'Guirnalda', 'Regalo', 'Chimenea', 'Fuegos artificiales', 'Brindis', 'Abrazo de medianoche', 'Amigo secreto',
    'Galleta de jengibre', 'Luces de colores', 'Carta a Papá Noel', 'Bota navideña', 'Copo de nieve', 'Burrito de Belén',
  ],
};

const ANIMALES: WordPack = {
  id: 'animales',
  label: 'Animales',
  emoji: '🐒',
  words: [
    'Pingüino', 'Canguro', 'Elefante', 'Gallina', 'Cangrejo', 'Mono', 'Jirafa', 'Serpiente', 'Tortuga', 'Llama',
    'Cóndor', 'Delfín', 'Oso perezoso', 'Pulpo', 'Conejo', 'Caballo', 'Mosquito', 'León', 'Rana', 'Pavo real',
    'Murciélago', 'Tiburón', 'Gato', 'Camello', 'Cuy',
  ],
};

const ACCIONES: WordPack = {
  id: 'acciones',
  label: 'Acciones',
  emoji: '🤸',
  words: [
    'Envolver un regalo', 'Bailar cumbia', 'Cambiar un pañal', 'Manejar un bus lleno', 'Buscar el celular perdido', 'Pelar una cebolla',
    'Tomarse un selfie', 'Colgar luces en el techo', 'Abrir un regalo que no te gustó', 'Bañar a un perro', 'Comer algo muy picante',
    'Tocar batería', 'Hacer cola en el banco', 'Quedarse dormido en una reunión', 'Pescar', 'Cortar el pavo', 'Montar bicicleta',
    'Sacar una muela', 'Planchar una camisa', 'Matar un zancudo', 'Empujar un auto', 'Esconder un regalo', 'Hacer yoga', 'Volar una cometa',
    'Cantar en karaoke',
  ],
};

const PELICULAS: WordPack = {
  id: 'peliculas',
  label: 'Películas y personajes',
  emoji: '🎬',
  words: [
    'Mi pobre angelito', 'El Grinch', 'Frozen', 'Titanic', 'El Rey León', 'Toy Story', 'Harry Potter', 'Buscando a Nemo',
    'Spider-Man', 'Shrek', 'Jurassic Park', 'La Sirenita', 'Batman', 'Coco', 'King Kong', 'Pinocho',
    'El expreso polar', 'Karate Kid', 'Rocky', 'Cenicienta', 'Drácula', 'Peter Pan', 'Aladdín', 'El Chavo del 8',
  ],
};

const COMIDA: WordPack = {
  id: 'comida',
  label: 'Comida',
  emoji: '🍽️',
  words: [
    'Ceviche', 'Pizza', 'Panetón', 'Lomo saltado', 'Helado', 'Hamburguesa', 'Arroz con leche', 'Puré de manzana', 'Pollo a la brasa',
    'Ensalada rusa', 'Chocolate caliente', 'Sopa', 'Tamal', 'Huevo frito', 'Palomitas de maíz', 'Sandía', 'Torta de cumpleaños',
    'Papas fritas', 'Queso', 'Turrón',
  ],
};

const LUGARES: WordPack = {
  id: 'lugares',
  label: 'Lugares',
  emoji: '🗺️',
  words: [
    'Playa', 'Aeropuerto', 'Hospital', 'Machu Picchu', 'Mercado', 'Iglesia', 'Circo', 'Cine', 'Colegio', 'Polo Norte',
    'Estadio', 'Biblioteca', 'Zoológico', 'Peluquería', 'Gimnasio', 'Restaurante', 'Selva', 'Banco', 'Juguetería', 'Ascensor',
  ],
};

export const MIME_PACKS: WordPack[] = [NAVIDAD, ANIMALES, ACCIONES, PELICULAS];
export const IMPOSTOR_PACKS: WordPack[] = [NAVIDAD, COMIDA, LUGARES, ANIMALES];

// ---------------------------------------------------------------- Trivia

export type TriviaLevel = 'easy' | 'hard';

export interface TriviaQuestion {
  level: TriviaLevel;
  question: string;
  answer: string;
  wrong: [string, string, string];
  /** Dato que se muestra al responder. */
  fact?: string;
}

const easy = (question: string, answer: string, wrong: [string, string, string], fact?: string): TriviaQuestion => ({ level: 'easy', question, answer, wrong, fact });
const hard = (question: string, answer: string, wrong: [string, string, string], fact?: string): TriviaQuestion => ({ level: 'hard', question, answer, wrong, fact });

export const TRIVIA: TriviaQuestion[] = [
  easy('¿Qué animales jalan el trineo de Papá Noel?', 'Renos', ['Caballos', 'Perros', 'Llamas']),
  easy('¿De qué color es la nariz del reno Rodolfo?', 'Roja', ['Verde', 'Azul', 'Negra'], 'Con su nariz brillante guía el trineo en la niebla.'),
  easy('Según la Biblia, ¿dónde nació Jesús?', 'En Belén', ['En Nazaret', 'En Jerusalén', 'En Roma']),
  easy('Según la tradición, ¿por dónde entra Papá Noel a las casas?', 'Por la chimenea', ['Por la ventana', 'Por el garaje', 'Por la cocina']),
  easy('¿Qué guió a los Reyes Magos hasta el Niño Jesús?', 'Una estrella', ['Un mapa', 'La luna', 'Un arcoíris']),
  easy('Según la tradición, ¿cuántos fueron los Reyes Magos?', 'Tres', ['Dos', 'Cuatro', 'Siete'], 'Melchor, Gaspar y Baltasar.'),
  easy('¿Quiénes ayudan a Papá Noel a fabricar juguetes?', 'Los duendes', ['Los pingüinos', 'Los piratas', 'Los osos']),
  easy('¿Qué día se celebra la Navidad?', '25 de diciembre', ['31 de diciembre', '6 de enero', '20 de diciembre']),
  easy('¿De qué suele ser la nariz de un muñeco de nieve?', 'De zanahoria', ['De plátano', 'De tomate', 'De pepino']),
  easy('¿Cómo se llama la mamá de Jesús?', 'María', ['Isabel', 'Ana', 'Marta']),
  easy('¿Qué personaje verde quiso robarse la Navidad?', 'El Grinch', ['Shrek', 'Hulk', 'La rana René']),
  easy('Según la tradición, ¿dónde vive Papá Noel?', 'En el Polo Norte', ['En la selva', 'En el desierto', 'En la luna']),
  easy('¿Cómo se llama la noche del 24 de diciembre?', 'Nochebuena', ['Noche Vieja', 'Noche de Reyes', 'Noche de Brujas']),
  easy('Según la tradición, ¿qué reciben los niños que se portaron mal?', 'Carbón', ['Piedras preciosas', 'Verduras', 'Calcetines']),
  easy('¿Cómo se llama el niño de «Mi pobre angelito»?', 'Kevin', ['Peter', 'Tommy', 'Charlie']),
  easy('¿Cómo se llama el muñeco de nieve de «Frozen»?', 'Olaf', ['Sven', 'Kristoff', 'Hans']),
  easy('¿Qué se suele poner en la punta del árbol de Navidad?', 'Una estrella', ['Un zapato', 'Una vela', 'Un pan']),
  easy('¿Quién era el esposo de María?', 'José', ['Pedro', 'Juan', 'Gaspar']),
  easy('En el nacimiento, ¿dónde está acostado el Niño Jesús?', 'En un pesebre', ['En una hamaca', 'En un barco', 'En un trineo']),
  easy('¿Qué suelen dejarle a Papá Noel los niños antes de dormir?', 'Leche y galletas', ['Sopa y pan', 'Café y queso', 'Agua y arroz']),

  hard('¿De qué país viene el panetón?', 'Italia', ['Perú', 'España', 'Francia'], 'Nació en Milán y los inmigrantes italianos lo trajeron a Sudamérica.'),
  hard('¿En qué país se estrenó «Noche de paz»?', 'Austria', ['Inglaterra', 'Italia', 'Suiza'], 'Se cantó por primera vez en Oberndorf, en 1818.'),
  hard('¿Qué regalos llevaron los Reyes Magos?', 'Oro, incienso y mirra', ['Oro, plata y bronce', 'Pan, vino y miel', 'Seda, perlas y oro']),
  hard('¿En qué santo se inspira Papá Noel?', 'San Nicolás', ['San Antonio', 'San Valentín', 'San Patricio'], 'Fue obispo de Myra, en la actual Turquía.'),
  hard('¿Qué país popularizó el árbol de Navidad moderno?', 'Alemania', ['Canadá', 'Grecia', 'Portugal']),
  hard('¿Quién organizó el famoso nacimiento de Greccio en 1223?', 'San Francisco de Asís', ['San Agustín', 'Santo Tomás de Aquino', 'San Martín de Porres']),
  hard('¿De qué país es originaria la flor de Navidad (poinsettia)?', 'México', ['Holanda', 'Japón', 'Egipto']),
  hard('¿Quién escribió «Cuento de Navidad»?', 'Charles Dickens', ['Mark Twain', 'Julio Verne', 'Oscar Wilde'], 'Se publicó en 1843.'),
  hard('¿Cómo se apellida el avaro de «Cuento de Navidad»?', 'Scrooge', ['Cratchit', 'Marley', 'Twist']),
  hard('¿Qué ballet de Chaikovski empieza en Nochebuena?', 'El cascanueces', ['El lago de los cisnes', 'La bella durmiente', 'Giselle']),
  hard('Contando a Rodolfo, ¿cuántos renos tiene Papá Noel?', 'Nueve', ['Seis', 'Ocho', 'Doce'], 'Los ocho clásicos aparecen en un poema de 1823; Rodolfo llegó en 1939.'),
  hard('¿Qué país regala cada año el árbol de Trafalgar Square, en Londres?', 'Noruega', ['Canadá', 'Rusia', 'Suecia'], 'Es un agradecimiento por la ayuda en la Segunda Guerra Mundial.'),
  hard('¿Qué fiesta se celebra el 6 de enero?', 'La Epifanía (Reyes)', ['Pentecostés', 'La Candelaria', 'Corpus Christi']),
  hard('¿Qué día es el Día de los Inocentes en Perú y España?', '28 de diciembre', ['1 de abril', '26 de diciembre', '2 de enero']),
  hard('¿En qué estación del año cae la Navidad en Perú?', 'Verano', ['Invierno', 'Otoño', 'Primavera']),
  hard('¿Cómo se llama la feria del 24 de diciembre en la Plaza de Armas del Cusco?', 'Santurantikuy', ['Inti Raymi', 'Qoyllur Riti', 'Warachikuy'], 'En quechua significa «venta de santos».'),
  hard('¿En qué siglo se publicó «Jingle Bells»?', 'Siglo XIX', ['Siglo XVII', 'Siglo XVIII', 'Siglo XX'], 'Fue en 1857, con otro título: «One Horse Open Sleigh».'),
  hard('«Joyeux Noël» es «Feliz Navidad» en…', 'Francés', ['Alemán', 'Italiano', 'Portugués']),
  hard('¿En qué país es muy popular comer pollo frito en Navidad?', 'Japón', ['India', 'Noruega', 'Argentina'], 'Viene de una campaña de KFC de los años setenta.'),
  hard('¿Quién canta «All I Want for Christmas Is You»?', 'Mariah Carey', ['Whitney Houston', 'Céline Dion', 'Madonna']),
  hard('¿Qué cantante puertorriqueño hizo famosa «Feliz Navidad»?', 'José Feliciano', ['Ricky Martin', 'Chayanne', 'Luis Fonsi'], 'La grabó en 1970, mezclando español e inglés.'),
];

// ---------------------------------------------------------------- Bingo

export interface BingoSymbol {
  id: string;
  emoji: string;
  name: string;
}

export const BINGO_SYMBOLS: BingoSymbol[] = (
  [
    ['🎅', 'Papá Noel'], ['🤶', 'Mamá Noel'], ['🦌', 'Reno'], ['⛄', 'Muñeco de nieve'], ['🎄', 'Árbol'], ['🎁', 'Regalo'],
    ['⭐', 'Estrella'], ['🔔', 'Campana'], ['🕯️', 'Vela'], ['👼', 'Angelito'], ['🧝', 'Duende'], ['🛷', 'Trineo'],
    ['❄️', 'Copo de nieve'], ['🍪', 'Galleta'], ['🍗', 'Pavo'], ['☕', 'Chocolate'], ['🍞', 'Panetón'], ['🧦', 'Calcetín'],
    ['🧤', 'Guantes'], ['🧣', 'Chalina'], ['👑', 'Corona'], ['🐫', 'Camello'], ['🐑', 'Oveja'], ['🌙', 'Luna'],
    ['🎆', 'Fuegos artificiales'], ['🥂', 'Brindis'], ['🎶', 'Villancico'], ['🧸', 'Osito'], ['🚂', 'Tren'], ['🐧', 'Pingüino'],
    ['🍬', 'Caramelo'], ['🎀', 'Lazo'], ['🏠', 'Casa'], ['💌', 'Carta'], ['🍎', 'Manzana'], ['🐮', 'Vaquita'],
  ] as const
).map(([emoji, name]) => ({ id: name, emoji, name }));

// ---------------------------------------------------------------- Reto o pregunta

export const DARES: string[] = [
  'Canta el coro de un villancico como si fuera una ópera.',
  'Imita a Papá Noel atorado en la chimenea durante 15 segundos.',
  'Baila como pingüino hasta que alguien se ría.',
  'Dile algo bonito a la persona que está a tu derecha.',
  'Habla como duende hasta tu próximo turno.',
  'Imita a alguien de la familia hasta que adivinen quién es.',
  'Dale un abrazo a tres personas distintas.',
  'Cuenta un chiste. Si nadie se ríe, cuenta otro.',
  'Camina por la sala como si fueras un reno.',
  'Haz un brindis de 20 segundos por la familia.',
  'Di «tres tristes tigres tragaban trigo» tres veces sin equivocarte.',
  'Tararea una canción hasta que alguien la adivine.',
  'Posa como estatua navideña durante 20 segundos sin reírte.',
  'Invéntate un paso de baile y haz que todos lo repitan.',
  'Describe a alguien de la sala sin decir su nombre hasta que adivinen.',
  'Vende un panetón como si estuvieras en un comercial de televisión.',
  'Haz tu mejor risa de Papá Noel: ¡jo, jo, jo!',
  'Mantente en un pie mientras dices cinco cosas de la cena.',
  'Organiza una foto grupal divertida con todos.',
  'Narra lo que hace la persona de enfrente como si fuera un partido de fútbol.',
  'Di el abecedario cantando, lo más rápido que puedas.',
  'Aplaude el ritmo de un villancico hasta que lo adivinen.',
  'Choca las manos con todos los que están jugando en menos de 20 segundos.',
  'Mira a alguien a los ojos: el primero que se ría pierde.',
];

export const QUESTIONS: string[] = [
  '¿Cuál es el regalo que más recuerdas de tu niñez?',
  '¿Cuál es la travesura más grande que hiciste de chico?',
  '¿Qué es lo que más agradeces de este año?',
  '¿Quién de la familia te hace reír más y por qué?',
  '¿Cuál es tu recuerdo favorito de una Navidad en familia?',
  '¿Qué plato de la cena navideña no puede faltar?',
  '¿Qué regalo recibiste y nunca usaste? (sin decir quién te lo dio)',
  'Si pudieras viajar mañana con toda la familia, ¿a dónde irían?',
  '¿Qué te gustaría aprender el próximo año?',
  '¿Cuál fue tu momento más feliz de este año?',
  '¿Qué canción te pone a bailar siempre?',
  '¿Qué superpoder elegirías y para qué lo usarías esta noche?',
  '¿Qué consejo de un familiar nunca olvidaste?',
  '¿Cuál ha sido tu mayor vergüenza en una fiesta?',
  '¿A quién de la familia llamarías para salir de un apuro?',
  '¿Hasta qué edad creíste en… los monstruos bajo la cama?',
  '¿Qué tradición nueva te gustaría empezar en la familia?',
  '¿Qué es lo más raro que has comido?',
  'Si la familia fuera una película, ¿cómo se llamaría?',
  '¿Qué le dirías a tu yo de hace diez años (o de cuando eras bebé)?',
  '¿Qué admiras de la persona que está a tu izquierda?',
  '¿Cuál es tu talento escondido? ¡Muéstralo si te animas!',
  '¿Qué harías si te ganaras la lotería esta noche?',
  '¿Qué deseas para la familia el próximo año?',
];
