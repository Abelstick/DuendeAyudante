import type { Note } from '@/shared/lib/melody';

export interface Carol {
  title: string;
  bpm: number;
  notes: Note[];
}

/** "67:1 69:0.5" → notas MIDI con su duración en tiempos. */
const tune = (text: string): Note[] =>
  text.split(' ').map((n) => {
    const [midi, beats] = n.split(':');
    return [Number(midi), Number(beats)];
  });

/** Comienzos de villancicos tradicionales, todos de dominio público (la app los toca, no son grabaciones). */
export const CAROLS: Carol[] = [
  { title: 'Campana sobre campana', bpm: 120, notes: tune('67:1 67:0.5 67:0.5 67:1 66:0.5 67:0.5 69:1.5 66:0.5 62:2 69:1 69:0.5 71:0.5 72:1 71:0.5 69:0.5 71:1.5 69:0.5 67:2') },
  { title: 'Los peces en el río', bpm: 100, notes: tune('79:1 79:0.5 79:0.5 79:1 78:0.5 76:0.5 78:0.5 76:0.5 78:0.5 75:0.5 71:2 81:1 81:0.5 81:0.5 81:1 79:0.5 78:0.5 79:0.5 78:0.5 79:0.5 78:0.5 76:2') },
  { title: 'Arre borriquito', bpm: 112, notes: tune('76:0.25 77:0.25 79:0.5 79:0.5 76:0.5 77:0.5 79:0.5 79:1 79:0.25 81:0.25 83:0.5 81:0.5 79:0.5 77:0.5 76:0.5 79:1 76:0.25 77:0.25 79:0.5 79:0.5 76:0.5 77:0.5 79:0.5 79:1 79:0.25 81:0.25 83:0.5 79:0.5 81:0.5 83:0.5 84:0.5 84:1') },
  { title: 'Noche de paz', bpm: 45, notes: tune('79:0.75 81:0.25 79:0.5 76:1.5 79:0.75 81:0.25 79:0.5 76:1.5 86:1 86:0.5 83:1.5 84:1 84:0.5 79:1.5') },
  { title: 'Jingle Bells (Navidad, Navidad)', bpm: 200, notes: tune('76:1 76:1 76:2 76:1 76:1 76:2 76:1 79:1 72:1.5 74:0.5 76:4 77:1 77:1 77:1.5 77:0.5 77:1 76:1 76:1 76:0.5 76:0.5 76:1 74:1 74:1 76:1 74:2 79:2') },
  { title: 'Ya llegó la Navidad (Deck the Halls)', bpm: 150, notes: tune('72:1.5 70:0.5 69:1 67:1 65:1 67:1 69:1 65:1 67:0.5 69:0.5 70:0.5 67:0.5 69:1.5 67:0.5 65:1 64:1 65:2') },
  { title: 'Venid, fieles todos (Adeste fideles)', bpm: 110, notes: tune('69:1 69:2 64:1 69:1 71:2 64:2 73:1 71:1 73:1 74:1 73:2 71:1 69:1 69:2 68:1 66:1 68:1 69:1 71:1 73:1 68:2 66:1.5 64:0.5 64:3') },
  { title: 'Oh árbol de Navidad (O Tannenbaum)', bpm: 90, notes: tune('62:1 67:0.75 67:0.25 67:1.5 69:0.5 71:0.75 71:0.25 71:1.5 71:0.5 69:0.5 71:0.5 72:1 66:1 69:1 67:1.5') },
  { title: 'We Wish You a Merry Christmas', bpm: 150, notes: tune('74:1 79:1 79:0.5 81:0.5 79:0.5 78:0.5 76:1 76:1 76:1 81:1 81:0.5 83:0.5 81:0.5 79:0.5 78:1 74:1 74:1 83:1 83:0.5 84:0.5 83:0.5 81:0.5 79:1 76:1 74:0.5 74:0.5 76:1 81:1 78:1 79:2') },
  { title: 'Al mundo paz (Joy to the World)', bpm: 110, notes: tune('86:1 85:0.75 83:0.25 81:1.5 79:0.5 78:1 76:1 74:1.5 81:0.5 83:1.5 83:0.5 85:1.5 85:0.5 86:1.5') },
];

/** Para tararear: canciones que siguen teniendo dueño, así que la app solo dice el título. */
export const HUM_TITLES: string[] = [
  'El burrito sabanero',
  'El tamborilero',
  'Rodolfo el reno',
  'Blanca Navidad',
  'Feliz Navidad (José Feliciano)',
  'Cholito Jesús',
  'Santa Claus llegó a la ciudad',
  'All I Want for Christmas Is You',
  'Last Christmas',
  ...CAROLS.map((c) => c.title),
];
