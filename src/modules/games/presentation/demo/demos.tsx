/** Guion de cada animación: qué se cuenta y qué se dibuja mientras tanto. */
import type { ReactNode } from 'react';
import { NOSE, Reindeer } from './Reindeer';
import { Balloon, BLUE, Clock, Cup, during, FLOOR, GOLD, GREEN, Hoop, hop, INK, Label, mix, Person, Phone, Pop, Prop, RED, Say, Table, Victory, wave } from './stage';

export interface Scene {
  text: string;
  draw: (t: number) => ReactNode;
}

/** Clave del juego (la misma de su dirección). */
export type DemoId = string;

/** Cada escena dura lo que toma leer o escuchar su texto. */
export const sceneMs = (scene: Scene) => Math.max(4200, 1200 + scene.text.length * 72);

const SKIN = '#c98d5e';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Fase de los pasos al caminar. */
const steps = (t: number, n = 5) => t * n * Math.PI * 2;
/** Ida y vuelta: 0 → 1 → 0. */
const trip = (u: number) => (u < 0.5 ? during(u, 0, 0.5) : 1 - during(u, 0.5, 1));
/** Número de vueltas completas y avance dentro de la actual. */
const laps = (t: number, n: number): [number, number] => {
  const u = Math.min(t * n, n);
  const done = Math.min(n, Math.floor(u));
  return [done, done === n ? 0 : u - done];
};
const show = (when: boolean, what: ReactNode) => (when ? what : null);
const victory = (text: string, color = RED, extra?: (t: number) => ReactNode): Scene => ({ text, draw: (t) => <Victory t={t} color={color}>{extra?.(t)}</Victory> });

/** Torre de vasos con pisos de 4, 3, 2 y 1; se ven los primeros `count`. */
function Tower({ x, y = FLOOR, count, color }: { x: number; y?: number; count: number; color: string }) {
  const spots = [4, 3, 2, 1].flatMap((n, floor) => range(n).map((i) => [x + (i - (n - 1) / 2) * 20, y - floor * 20] as const));
  return spots.slice(0, count).map(([cx, cy]) => <Cup key={`${cx}-${cy}`} x={cx} y={cy} color={color} />);
}

/** Una pista de la carrera de vasos: los que ya llegaron, los que faltan y quien corre. */
function CupLane({ t, y, color, shirt, total, skin }: { t: number; y: number; color: string; shirt: string; total: number; skin?: string }) {
  const [done, u] = laps(t, total);
  const cupX = (i: number) => 130 + i * 38;
  const x = done >= total ? 86 : mix(86, cupX(done) - 16, trip(u));
  const carrying = done < total && u >= 0.5;
  return (
    <>
      <Hoop x={48} y={y} color={color} />
      {range(done).map((i) => (
        <Cup key={i} x={32 + (i % 3) * 16} y={y - 2 + Math.floor(i / 3) * 5} color={color} scale={0.75} />
      ))}
      {range(total)
        .slice(done + (carrying ? 1 : 0))
        .map((i) => (
          <Cup key={i} x={cupX(i)} y={y} color={color} scale={0.75} />
        ))}
      <Person x={x} y={y} scale={0.75} color={shirt} skin={skin} walk={done >= total ? 0 : steps(t, 14)} look={carrying ? -1 : 1} left={carrying ? [-18, 14] : [-15, 26]} />
      {carrying && <Cup x={x - 15} y={y - 24} color={color} scale={0.75} />}
    </>
  );
}

const bodyPose: Record<string, { left: [number, number]; right: [number, number] }> = {
  Cabeza: { left: [-13, -24], right: [13, -24] },
  Hombros: { left: [-13, 2], right: [13, 2] },
  Rodillas: { left: [-9, 40], right: [9, 40] },
};

function Duel({ order, grab = 0 }: { order: string; grab?: number }) {
  const pose = bodyPose[order];
  return (
    <>
      <Person x={105} look={1} {...(pose ?? { left: [-15, 26], right: [mix(15, 46, grab), mix(26, 34, grab)] })} tilt={pose ? 0 : grab * 10} />
      <Person x={215} color={GREEN} skin={SKIN} look={-1} {...(pose ?? { right: [15, 26], left: [mix(-15, -30, grab), mix(26, 34, grab)] })} mouth={pose ? 'smile' : 'open'} />
    </>
  );
}

/** Fila sentada, de perfil: cada quien dibuja en la espalda de quien tiene delante. */
function BackRow({ t, active }: { t: number; active: number }) {
  return range(4).map((i) => {
    const x = 270 - i * 58;
    const drawing = i === active;
    return <Person key={i} x={x} sit color={[RED, GREEN, BLUE, GOLD][i]} skin={i % 2 ? SKIN : undefined} look={-1} left={drawing ? [-36 + wave(t, 5) * 5, 8 + Math.cos(t * 10 * Math.PI) * 6] : [-14, 24]} />;
  });
}

/** Bolita liviana, de las amarillas que vienen con los vasos. */
const Ball = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="6" fill="#ffd84a" stroke={INK} strokeWidth="2" />;

/** Aire que sale de un globo; `dir` -1 sopla hacia la izquierda. */
function Wind({ x, y, phase, dir = 1, short }: { x: number; y: number; phase: number; dir?: 1 | -1; short?: boolean }) {
  return range(3).map((i) => (
    <path key={i} transform={`translate(${x + dir * (phase * 12 + i * 3)} ${y + i * 7}) scale(${dir * (short ? 0.5 : 0.8)} 0.8)`} d="M0 0 q8 -5 16 0 t16 0" stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity={1 - phase * 0.7} />
  ));
}

/** Dos rivales empujan el mismo vaso con el aire de sus globos. */
function AirDuel({ t, cupX, cupY = 128, tilt = 0, won }: { t: number; cupX: number; cupY?: number; tilt?: number; won?: boolean }) {
  const mine = (t * 3) % 1;
  const theirs = (t * 3 + 0.5) % 1;
  return (
    <>
      <Table x={85} width={150} />
      <Cup x={cupX} y={cupY} tilt={tilt} color={GOLD} />
      <Person x={45} y={FLOOR + (won ? hop((t * 6) % 1, 12) : 0)} look={1} left={won ? [-20, -26] : [6, 0]} right={won ? [20, -26] : [22, 0]} mouth={won ? 'open' : 'smile'} />
      <Person x={275} color={GREEN} skin={SKIN} look={-1} right={[-6, 0]} left={[-22, 0]} mouth={won ? 'flat' : 'smile'} />
      {!won && (
        <>
          <Balloon x={74} y={108} size={mix(1, 0.4, mine)} color={RED} />
          <Balloon x={246} y={108} size={mix(1, 0.4, theirs)} color={GREEN} />
          <Wind x={92} y={106} phase={mine} />
          <Wind x={228} y={106} phase={theirs} dir={-1} />
        </>
      )}
    </>
  );
}

/** Vaso que gira sobre su centro: 0 = boca arriba, 180 = boca abajo. */
const FlipCup = ({ x, y, turn, color }: { x: number; y: number; turn: number; color: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <Cup x={0} y={10} up color={color} />
  </g>
);

/** Fila de tres con globos entre uno y otro; `x` es quien va adelante. */
function Train({ x, t, balloons }: { x: number; t: number; balloons: number }) {
  return (
    <>
      {range(3).map((i) => <Person key={i} x={x - i * 52} color={[RED, GREEN, BLUE][i]} skin={i === 1 ? SKIN : undefined} look={1} left={[-11, 16]} right={[11, 16]} walk={steps(t, 6)} />)}
      {range(Math.min(2, balloons)).map((i) => <Balloon key={i} x={x - 26 - i * 52} y={132 + Math.abs(wave(t, 6)) * 2} color={GOLD} size={0.95} />)}
    </>
  );
}

/** Seis vasos con agua sobre la mesa; `fill` = cuántos ya están llenos. */
function River({ fill }: { fill: number }) {
  return (
    <>
      <Table x={90} width={200} />
      {range(6).map((i) => (
        <g key={i}>
          <Cup x={110 + i * 32} y={128} up color="#fff" />
          {i < fill && <path d="M-8 -18 L8 -18 L6 -1 L-6 -1 Z" transform={`translate(${110 + i * 32} 128)`} fill={BLUE} opacity="0.65" />}
        </g>
      ))}
    </>
  );
}

/** Los seis vasos de «Pica y encesta»: tres atrás y tres adelante. */
const CATCH_X = [228, 252, 276, 238, 262, 286];

/** Tablero de tres en raya visto desde arriba, con las jugadas en orden. */
function Board({ lines, moves = 0, won }: { lines: number; moves?: number; won?: boolean }) {
  const cell = (n: number) => [122 + (n % 3) * 38, 62 + Math.floor(n / 3) * 38] as const;
  return (
    <>
      <rect x="98" y="38" width="124" height="124" rx="6" fill="#b97f45" stroke={INK} strokeWidth="2" />
      <path d="M141 43 V157 M179 43 V157 M103 81 H217 M103 119 H217" stroke="#fff" strokeWidth="4" pathLength={1} strokeDasharray={`${lines} 1`} />
      {[4, 0, 2, 1, 6].slice(0, moves).map((n, i) => {
        const [cx, cy] = cell(n);
        return (
          <g key={n}>
            <circle cx={cx} cy={cy} r="13" fill={i % 2 ? GREEN : RED} stroke={INK} strokeWidth="2" />
            <circle cx={cx} cy={cy} r="8" fill="none" stroke="#fff" strokeWidth="2" opacity="0.6" />
          </g>
        );
      })}
      {won && <path d="M206 50 L114 150" stroke={GOLD} strokeWidth="6" strokeLinecap="round" />}
    </>
  );
}

/** Vasos metidos uno dentro de otro; el número `marked` (desde abajo) es de otro color. */
function Column({ x, y = 140, count, marked }: { x: number; y?: number; count: number; marked: number }) {
  return range(Math.min(7, count)).map((i) => <Cup key={i} x={x} y={y - i * 6} color={i === marked ? GOLD : RED} />);
}

export const DEMOS: Record<DemoId, Scene[]> = {
  // ------------------------------------------------------------ En vivo
  villancico: [
    {
      text: 'La app toca solo tres segundos de un villancico.',
      draw: (t) => (
        <>
          <Phone x={160} y={100} scale={1.3}>
            <Prop x={0} y={0} size={26 + wave(t, 6) * 3}>🎄</Prop>
          </Phone>
          {range(5).map((i) => {
            const u = (t * 2 + i * 0.2) % 1;
            return <Prop key={i} x={160 + (i % 2 ? 1 : -1) * (45 + u * 75)} y={120 - u * 70 + i * 6} size={22}>{i % 2 ? '🎵' : '🎶'}</Prop>;
          })}
        </>
      ),
    },
    {
      text: 'Quien lo reconozca levanta la mano y dice el nombre.',
      draw: (t) => (
        <>
          <Person x={70} color={BLUE} mouth="flat" />
          <Person x={165} right={t > 0.35 ? [16, -32] : [15, 26]} y={FLOOR + (t > 0.35 && t < 0.6 ? hop((t - 0.35) * 4, 12) : 0)} mouth={t > 0.35 ? 'open' : 'smile'} />
          <Person x={260} color={GREEN} skin={SKIN} mouth="flat" look={-1} />
          {show(t > 0.5, <Say x={165} y={76} width={128}>¡Noche de paz!</Say>)}
        </>
      ),
    },
    {
      text: '¿Nadie sabe? Escuchen un poco más, o que alguien lo tararee sin letra.',
      draw: (t) => (
        <>
          <Person x={90} mouth="open" tilt={wave(t, 2) * 5} />
          {range(3).map((i) => <Prop key={i} x={125 + i * 26} y={95 - i * 12 + wave(t + i * 0.2, 2) * 5} size={20}>🎵</Prop>)}
          <Person x={235} color={GREEN} skin={SKIN} look={-1} left={[-10, -10]} mouth="flat" />
          <Prop x={260} y={62}>{t > 0.6 ? '💡' : '❓'}</Prop>
        </>
      ),
    },
  ],
  'duelo-vaso': [
    {
      text: 'Pónganse frente a frente, con un vaso en medio.',
      draw: (t) => (
        <>
          <Person x={mix(30, 105, during(t, 0, 0.5))} walk={t < 0.5 ? steps(t) : 0} look={1} />
          <Person x={mix(290, 215, during(t, 0, 0.5))} color={GREEN} skin={SKIN} walk={t < 0.5 ? steps(t) : 0} look={-1} />
          <Cup x={160} y={mix(60, FLOOR, during(t, 0.5, 0.75))} color={GOLD} />
        </>
      ),
    },
    {
      text: 'La app da órdenes: cabeza, hombros, rodillas… y todos se tocan ahí.',
      draw: (t) => {
        const order = ['Cabeza', 'Hombros', 'Rodillas', 'Cabeza'][Math.min(3, Math.floor(t * 4))]!;
        return (
          <>
            <Duel order={order} />
            <Cup x={160} color={GOLD} />
            <Say x={160} y={76} width={92}>{`¡${order}!`}</Say>
          </>
        );
      },
    },
    {
      text: 'Y de pronto… ¡vaso! Gana el primero que lo agarre.',
      draw: (t) => {
        const grab = during(t, 0.35, 0.45);
        const up = during(t, 0.6, 0.75);
        return (
          <>
            {up > 0 ? (
              <>
                <Person x={118} look={1} right={[22, mix(26, -28, up)]} mouth="open" />
                <Person x={215} color={GREEN} skin={SKIN} look={-1} mouth="flat" />
                <Cup x={142} y={mix(FLOOR, 96, up)} color={GOLD} />
              </>
            ) : (
              <>
                <Duel order={t < 0.3 ? 'Hombros' : 'vaso'} grab={grab} />
                <Cup x={160} color={GOLD} />
              </>
            )}
            {show(t > 0.28 && t < 0.7, <Say x={160} y={76} width={92} size={16}>¡VASO!</Say>)}
          </>
        );
      },
    },
  ],
  'duelo-aire': [
    {
      text: 'Un vaso en medio de la mesa y una persona en cada extremo, con su globo.',
      draw: (t) => (
        <>
          <Table x={85} width={150} />
          {show(t > 0.15, <Cup x={160} y={mix(60, 128, during(t, 0.15, 0.4))} color={GOLD} />)}
          <Person x={45} look={1} right={[22, 0]} />
          <Person x={275} color={GREEN} skin={SKIN} look={-1} left={[-22, 0]} />
          {show(t > 0.5, <Balloon x={70} y={112} size={0.45} color={RED} />)}
          {show(t > 0.6, <Balloon x={250} y={112} size={0.45} color={GREEN} />)}
        </>
      ),
    },
    {
      text: 'Inflen el globo y suelten el aire contra el vaso, para empujarlo hacia su rival.',
      draw: (t) => <AirDuel t={t} cupX={160 + wave(t, 1.5) * 28} />,
    },
    {
      text: 'Inflen de nuevo las veces que haga falta. ¡Gana quien lo bote por el lado contrario!',
      draw: (t) => {
        const fall = during(t, 0.55, 0.75);
        return <AirDuel t={t} cupX={mix(150, 226, during(t, 0.05, 0.55)) + fall * 14} cupY={mix(128, FLOOR + 6, fall)} tilt={fall * 110} won={t > 0.72} />;
      },
    },
  ],
  'carrera-vasos': [
    {
      text: 'Hagan una fila de vasos por equipo y pongan un aro al inicio.',
      draw: (t) =>
        [128, FLOOR].flatMap((y, lane) => [
          <Hoop key={`h${lane}`} x={48} y={y} color={lane ? GREEN : RED} />,
          ...range(5).map((i) => show(t > 0.1 + i * 0.13, <Cup key={`${lane}-${i}`} x={130 + i * 38} y={y} color={lane ? GREEN : RED} scale={0.9} />)),
        ]),
    },
    {
      text: 'A la señal, cada quien lleva sus vasos al aro, de uno en uno.',
      draw: (t) => (
        <>
          <CupLane t={t} y={128} color={RED} shirt={RED} total={5} />
          <CupLane t={t * 0.72} y={FLOOR + 8} color={GREEN} shirt={GREEN} skin={SKIN} total={5} />
        </>
      ),
    },
    victory('Gana quien junte primero todos sus vasos, bien parados.'),
  ],
  'globo-grua': [
    {
      text: 'Mete el globo en el vaso e ínflalo ahí dentro, hasta que quede sujeto.',
      draw: (t) => {
        const size = mix(0.35, 1, during(t, 0.2, 0.85));
        return (
          <>
            <Table x={110} width={150} />
            {[185, 215, 240].map((x) => <Cup key={x} x={x} up y={128} color={GOLD} />)}
            <Balloon x={145} y={mix(110, 98, size)} size={size} />
            <Cup x={145} up y={128} color={GOLD} />
            <Person x={85} look={1} right={[mix(26, 34, size), -12]} mouth="open" />
          </>
        );
      },
    },
    {
      text: 'Levántalo sin tocar el vaso con las manos y llévalo a la otra mesa.',
      draw: (t) => {
        const x = mix(75, 212, during(t, 0.2, 0.8));
        const lift = during(t, 0, 0.2) - during(t, 0.8, 1);
        const cupY = 134 - lift * 22;
        return (
          <>
            <Table x={12} width={72} top={134} />
            <Table x={238} width={72} top={134} />
            <Cup x={30} up y={134} color={GOLD} />
            <Person x={x} walk={t > 0.2 && t < 0.8 ? steps(t, 7) : 0} look={1} right={[26, cupY - FLOOR + 5]} />
            <Balloon x={x + 32} y={cupY - 28} />
            <Cup x={x + 32} up y={cupY} color={GOLD} />
          </>
        );
      },
    },
    {
      text: 'Suelta el aire y regresa por otro. ¡Gana quien lleve más en un minuto!',
      draw: (t) => {
        const size = 1 - during(t, 0.1, 0.45) * 0.7;
        return (
          <>
            <Table x={150} width={140} top={134} />
            {range(1 + Math.floor(t * 3.9)).map((i) => <Cup key={i} x={175 + i * 28} up y={134} color={GOLD} />)}
            {show(t < 0.5, <Balloon x={175 + wave(t, 6) * 3} y={mix(66, 108, size)} size={size} />)}
            <Person x={mix(120, 45, during(t, 0.5, 0.9))} walk={t > 0.5 ? steps(t, 6) : 0} look={t > 0.5 ? -1 : 1} right={t > 0.5 ? [15, 26] : [32, -14]} />
            <Clock x={290} y={60} t={t}>1 min</Clock>
          </>
        );
      },
    },
  ],
  'torre-vasos': [
    {
      text: 'Cada equipo arma una torre: cuatro vasos abajo, luego tres, dos y uno.',
      draw: (t) => (
        <>
          <Person x={75} look={1} right={[30 + wave(t, 5) * 5, 10 - t * 30]} />
          <Tower x={170} count={Math.floor(t * 11.5)} color={RED} />
          <Person x={265} color={GREEN} skin={SKIN} look={-1} left={[-30 + wave(t, 4) * 5, 10 - t * 30]} />
        </>
      ),
    },
    {
      text: 'Con mucho cuidado, coloquen una esfera en la punta.',
      draw: (t) => {
        const u = during(t, 0.1, 0.75);
        const x = mix(112, 170, u);
        const y = mix(100, 92, u) - Math.sin(u * Math.PI) * 22;
        return (
          <>
            <Tower x={170} count={10} color={RED} />
            <Person x={95} look={1} right={[t < 0.8 ? Math.min(50, x - 101) : 15, t < 0.8 ? y - 118 : 26]} mouth="flat" />
            <circle cx={x} cy={y} r="8" fill={GOLD} stroke={INK} strokeWidth="2" />
          </>
        );
      },
    },
    {
      text: 'Si aguanta tres segundos sin que nadie la toque, ¡ganaron!',
      draw: (t) => (
        <>
          <Tower x={160} count={10} color={RED} />
          <circle cx="160" cy="92" r="8" fill={GOLD} stroke={INK} strokeWidth="2" />
          <Person x={55} look={1} y={FLOOR + (t > 0.7 ? hop((t * 5) % 1, 12) : 0)} left={t > 0.7 ? [-18, -26] : undefined} right={t > 0.7 ? [18, -26] : undefined} />
          <Person x={265} color={GREEN} skin={SKIN} look={-1} y={FLOOR + (t > 0.7 ? hop((t * 5 + 0.5) % 1, 12) : 0)} left={t > 0.7 ? [-18, -26] : undefined} right={t > 0.7 ? [18, -26] : undefined} />
          <Label x={160} y={62} size={30}>{t > 0.7 ? '¡Sí!' : String(Math.min(3, 1 + Math.floor(t / 0.24)))}</Label>
        </>
      ),
    },
  ],
  'desafio-globo': [
    {
      text: 'Lanza el globo y mantenlo en el aire a golpecitos.',
      draw: (t) => {
        const u = (t * 3) % 1;
        return (
          <>
            <Table x={180} width={120} />
            {range(4).map((i) => <Cup key={i} x={200 + i * 26} y={128} color={RED} />)}
            <Person x={110} right={[10, u < 0.15 || u > 0.85 ? -36 : -18]} />
            <Balloon x={120} y={66 + hop(u, 30)} />
          </>
        );
      },
    },
    {
      text: 'Mientras flota, ve juntando los vasos de la mesa, uno dentro de otro.',
      draw: (t) => {
        const [done, u] = laps(t, 4);
        const x = done < 4 ? 240 - done * 26 : 136;
        return (
          <>
            <Table x={120} width={160} />
            {range(4).slice(done).map((i) => <Cup key={i} x={i === done ? mix(240 - i * 26, 262, during(u, 0.4, 1)) : 240 - i * 26} y={128 - (i === done ? Math.sin(during(u, 0.4, 1) * Math.PI) * 26 : 0)} color={RED} />)}
            {range(done + 1).map((i) => <Cup key={`s${i}`} x={262} y={128 - i * 6} color={RED} />)}
            <Person x={90} look={1} right={[Math.min(44, x - 99), 2]} left={[-6, u < 0.3 ? -36 : -14]} />
            <Balloon x={92} y={62 + hop(u, 24)} />
          </>
        );
      },
    },
    {
      text: 'Tienes treinta segundos. Si el globo se cae, se acaba tu turno.',
      draw: (t) => {
        const y = mix(50, 160, during(t, 0.2, 0.7));
        return (
          <>
            <Clock x={280} y={60} t={t}>30 s</Clock>
            <Person x={120} right={[34, t < 0.7 ? 0 : 26]} left={t < 0.7 ? [-20, -14] : [-15, 26]} look={1} mouth={t > 0.5 ? 'open' : 'smile'} />
            <Balloon x={185 + wave(t, 2) * 8} y={y} />
            {show(t > 0.72, <Say x={120} y={76} width={76}>¡Uyyy!</Say>)}
          </>
        );
      },
    },
  ],
  'telefono-malogrado': [
    {
      text: 'Siéntense en fila. Solo la última persona ve la figura secreta.',
      draw: (t) => (
        <>
          <BackRow t={0} active={-1} />
          <Phone x={290} y={62} scale={0.6} screen="#fff">
            <Prop x={0} y={0} size={34}>{t > 0.3 ? '⭐' : '🙈'}</Prop>
          </Phone>
        </>
      ),
    },
    {
      text: 'Sin hablar, la dibuja con el dedo en la espalda de quien está delante, y así van pasándola.',
      draw: (t) => {
        const active = Math.min(2, Math.floor(t * 3));
        return (
          <>
            <BackRow t={t} active={active} />
            <Prop x={241 - active * 58} y={66} size={18 + wave(t, 6) * 2}>⭐</Prop>
            <Prop x={160} y={42} size={20}>🤫</Prop>
          </>
        );
      },
    },
    {
      text: 'El primero la dibuja en la hoja. ¡Gana el equipo que termine antes y la haga bien!',
      draw: (t) => {
        const u = during(t, 0.1, 0.65);
        return (
          <>
            <Person x={245} sit look={-1} left={[-44 + wave(t, 6) * (u < 1 ? 5 : 0), 0]} />
            <rect x="85" y="48" width="96" height="104" rx="4" fill="#fff" stroke={INK} strokeWidth="2" />
            <path d="M133 66 L142 90 L167 90 L147 105 L154 130 L133 115 L112 130 L119 105 L99 90 L124 90 Z" fill={u === 1 ? GOLD : 'none'} stroke={INK} strokeWidth="3" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - u} />
            {show(t > 0.75, <Prop x={175} y={56} size={30}>✅</Prop>)}
          </>
        );
      },
    },
  ],
  'no-veo': [
    {
      text: 'Una persona se venda los ojos y su pareja será la guía.',
      draw: (t) => (
        <>
          <Person x={120} blind={t > 0.45} left={t < 0.5 ? [-14, -20] : undefined} right={t < 0.5 ? [14, -20] : undefined} />
          <Person x={215} color={GREEN} skin={SKIN} look={-1} left={t > 0.55 ? [-28, 0] : undefined} />
          <Balloon x={290} y={156} color={RED} />
        </>
      ),
    },
    {
      text: 'El guía solo puede hablar: «¡adelante!», «¡a la derecha!».',
      draw: (t) => (
        <>
          <Person x={mix(40, 190, during(t, 0.05, 0.95)) + wave(t, 2) * 8} blind walk={steps(t, 5)} left={[-26, 0]} right={[26, 0]} tilt={wave(t, 2) * 5} />
          <Balloon x={225} y={156} color={RED} />
          <Person x={290} color={GREEN} skin={SKIN} look={-1} mouth={wave(t, 6) > 0 ? 'open' : 'flat'} left={[-24, -8]} />
          <Say x={268} y={76} width={98}>{t < 0.5 ? '¡Adelante!' : '¡Derecha!'}</Say>
        </>
      ),
    },
    {
      text: '¡Pisa! Gana la pareja que reviente el globo en menos tiempo.',
      draw: (t) => (
        <>
          <Person x={148} y={FLOOR + (t < 0.4 ? hop(t / 0.4, 34) : 0)} blind={t < 0.6} left={[-20, t > 0.4 ? -26 : -8]} right={[20, t > 0.4 ? -26 : -8]} mouth="open" />
          {show(t < 0.38, <Balloon x={162} y={156} color={RED} />)}
          <Pop x={175} y={150} t={t} at={0.38} />
          <Person x={250} color={GREEN} skin={SKIN} look={-1} left={t > 0.4 ? [-18, -26] : undefined} right={t > 0.4 ? [18, -26] : undefined} y={FLOOR + (t > 0.4 ? hop((t * 5) % 1, 12) : 0)} />
          <Clock x={50} y={65} t={Math.min(t, 0.38)} />
        </>
      ),
    },
  ],
  'nariz-reno': [
    {
      text: 'Mira bien dónde va la nariz del reno.',
      draw: (t) => (
        <>
          <g transform="translate(120 24) scale(0.85)">
            <Reindeer nose />
            <circle cx={NOSE.x} cy={NOSE.y} r={14 + ((t * 3) % 1) * 10} fill="none" stroke={RED} strokeWidth="2" opacity={1 - ((t * 3) % 1)} />
          </g>
          <Person x={70} look={1} />
        </>
      ),
    },
    {
      text: 'La pantalla se oscurece. Cierra los ojos y da una vuelta.',
      draw: (t) => (
        <>
          <Phone x={235} y={100} scale={1.3} screen={INK}>
            <Prop x={0} y={0}>🌀</Prop>
          </Phone>
          {/* Se angosta y se ve de espaldas: parece girar */}
          <g transform={`translate(100 0) scale(${Math.max(0.15, Math.abs(Math.cos(t * Math.PI * 4)))} 1)`}>
            <Person x={0} blind back={Math.cos(t * Math.PI * 4) < 0} left={[-26, 4]} right={[26, 4]} />
          </g>
          <Prop x={100} y={66} tilt={t * 720} size={20}>💫</Prop>
        </>
      ),
    },
    {
      text: 'Toca donde crees que va. ¡Gana quien quede más cerca!',
      draw: (t) => {
        const u = during(t, 0.1, 0.5);
        return (
          <>
            <g transform="translate(120 24) scale(0.85)">
              <Reindeer nose={false} />
              <circle cx={mix(0, 118, u)} cy={mix(140, 122, u)} r="10" fill={RED} stroke="#fff" strokeWidth="2" />
              {show(t > 0.6, <circle cx={NOSE.x} cy={NOSE.y} r="11" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />)}
            </g>
            <Person x={62} blind={t < 0.6} right={[mix(20, 48, u), mix(0, 4, u)]} mouth={t > 0.6 ? 'open' : 'smile'} />
            {show(t > 0.65, <Say x={62} y={76} width={100}>¡Casi, casi!</Say>)}
          </>
        );
      },
    },
  ],
  'regalo-caliente': [
    {
      text: 'En ronda, pasen el regalo mientras suena la música.',
      draw: (t) => {
        const at = t * 6;
        const i = Math.floor(at) % 6;
        const order = [0, 1, 2, 3, 2, 1];
        const u = during(at % 1, 0.2, 0.8);
        const x = mix(50 + order[i]! * 73, 50 + order[(i + 1) % 6]! * 73, u);
        return (
          <>
            {range(4).map((p) => <Person key={p} x={50 + p * 73} color={[RED, GREEN, BLUE, GOLD][p]} skin={p % 2 ? SKIN : undefined} left={[-22, 4]} right={[22, 4]} />)}
            <Prop x={x} y={126 + hop(u, 14)}>🎁</Prop>
            <Prop x={60 + wave(t, 2) * 8} y={52} size={20}>🎵</Prop>
            <Prop x={260 - wave(t, 2) * 8} y={52} size={20}>🎶</Prop>
          </>
        );
      },
    },
    {
      text: 'La música se corta sola. ¡Alto! Quien tenga el regalo sale o cumple un reto.',
      draw: (t) => (
        <>
          {range(4).map((p) => (
            <Person key={p} x={50 + p * 73 + (p === 2 ? during(t, 0.65, 1) * 14 : 0)} color={[RED, GREEN, BLUE, GOLD][p]} skin={p % 2 ? SKIN : undefined} left={p === 2 ? [-12, 8] : undefined} right={p === 2 ? [12, 8] : undefined} look={p < 2 ? 1 : p > 2 ? -1 : 0} mouth={p === 2 ? 'open' : 'smile'} />
          ))}
          <Prop x={196 + during(t, 0.65, 1) * 14} y={134}>🎁</Prop>
          <Label x={160} y={62} size={26 + wave(t, 3) * 2} color={RED}>¡ALTO!</Label>
        </>
      ),
    },
    victory('El último que quede se lleva el regalo.', GOLD, (t) => <Prop x={160} y={135 + hop((t * 4) % 1, 16)}>🎁</Prop>),
  ],
  'munecos-papel': [
    {
      text: 'Cada equipo elige a su muñeco de nieve y toma sus rollos de papel.',
      draw: (t) => (
        <>
          <Person x={160} mouth="open" y={FLOOR + hop((t * 3) % 1, 8)} />
          <Person x={75} color={BLUE} look={1} right={[24, 0]} />
          <Person x={245} color={GREEN} skin={SKIN} look={-1} left={[-24, 0]} />
          <Prop x={103} y={118} size={22}>🧻</Prop>
          <Prop x={217} y={118} size={22}>🧻</Prop>
        </>
      ),
    },
    {
      text: 'En dos minutos, envuélvanlo de pies a cuello. ¡La cara queda libre!',
      draw: (t) => {
        const angle = t * Math.PI * 8;
        return (
          <>
            <Person x={160} left={[-13, 26]} right={[13, 26]} />
            {range(Math.floor(t * 11)).map((i) => <rect key={i} x="140" y={168 - i * 6} width="40" height="7" rx="3" fill="#fff" stroke="#c3cadb" strokeWidth="1.5" transform={`rotate(${i % 2 ? 4 : -4} 160 ${171 - i * 6})`} />)}
            <Person x={160 + Math.cos(angle) * 72} color={GREEN} skin={SKIN} walk={steps(t, 8)} look={-Math.sign(Math.cos(angle))} left={[-22, 6]} right={[22, 6]} />
            <Clock x={290} y={58} t={t}>2 min</Clock>
          </>
        );
      },
    },
    {
      text: 'Gorro, chalina ¡y foto! Gana el muñeco más aplaudido.',
      draw: (t) => (
        <>
          <Person x={160} left={[-26, -12]} right={[26, -12]} tilt={wave(t, 2) * 4}>
            {range(6).map((i) => <rect key={i} x="-16" y={-62 + i * 10} width="32" height="11" rx="4" fill="#fff" stroke="#c3cadb" strokeWidth="1.5" />)}
            <rect x="-14" y="-65" width="28" height="7" rx="3" fill={GREEN} stroke={INK} strokeWidth="1.5" />
          </Person>
          {[65, 255].map((x, i) => <Person key={x} x={x} color={i ? BLUE : GOLD} skin={i ? SKIN : undefined} look={i ? -1 : 1} left={[-6 - Math.abs(wave(t, 5)) * 8, 12]} right={[6 + Math.abs(wave(t, 5)) * 8, 12]} />)}
          <Prop x={110} y={60}>👏</Prop>
          <Prop x={210} y={60}>📸</Prop>
          {show(t > 0.5 && t < 0.56, <rect width="320" height="200" fill="#fff" opacity="0.8" />)}
        </>
      ),
    },
  ],
  'galleta-cara': [
    {
      text: 'Inclina la cabeza y ponte una galleta en la frente.',
      draw: (t) => <CookieFace x={0} y={mix(-85, -34, during(t, 0.1, 0.6))} />,
    },
    {
      text: 'Moviendo solo la cara, hazla bajar hasta la boca. ¡Sin manos!',
      draw: (t) => <CookieFace x={wave(t, 2) * 14 + 8} y={mix(-34, 14, during(t, 0.1, 0.9))} wiggle={wave(t, 5)} />,
    },
    {
      text: 'Si se cae, empieza de nuevo. Gana quien se la coma primero.',
      draw: (t) => <CookieFace x={0} y={mix(18, 26, during(t, 0, 0.3))} bite={during(t, 0.25, 0.7)} />,
    },
  ],
  'encesta-nieve': [
    {
      text: 'Junten seis vasos por equipo y párense a unos dos metros.',
      draw: (t) => (
        <>
          <Person x={mix(200, 60, during(t, 0.1, 0.7))} walk={t < 0.7 ? steps(t, 5) : 0} look={t < 0.7 ? -1 : 1} />
          {range(6).map((i) => <Cup key={i} x={235 + (i % 3) * 22 + (i > 2 ? 8 : 0)} y={i > 2 ? 186 : 172} up color={GOLD} />)}
          <path d="M75 184 H215" stroke={INK} strokeWidth="2" strokeDasharray="5 5" />
          <Label x={145} y={196} size={12}>2 metros</Label>
        </>
      ),
    },
    {
      text: 'Lancen las bolitas para que caigan dentro de los vasos.',
      draw: (t) => {
        const [done, u] = laps(t, 4);
        return (
          <>
            <Person x={60} look={1} right={u < 0.25 ? [6, -26] : [28, -8]} />
            {show(u > 0.2, <circle cx={mix(80, 240 + done * 18, (u - 0.2) / 0.8)} cy={mix(105, 158, (u - 0.2) / 0.8) + hop((u - 0.2) / 0.8, 62)} r="6" fill="#fff" stroke={INK} strokeWidth="2" />)}
            {range(6).map((i) => <Cup key={i} x={235 + (i % 3) * 22 + (i > 2 ? 8 : 0)} y={i > 2 ? 186 : 172} up color={GOLD} />)}
            {range(Math.min(done, 3)).map((i) => <circle key={i} cx={235 + i * 22} cy={152} r="6" fill="#fff" stroke={INK} strokeWidth="2" />)}
          </>
        );
      },
    },
    victory('Gana quien enceste más en un minuto.', BLUE),
  ],
  'nieve-ciegas': [
    {
      text: 'Pongan el algodón en un tazón y otro vacío al lado. Véndate los ojos.',
      draw: (t) => <SnowSpoon t={0} blind={t > 0.6} moved={0} />,
    },
    {
      text: 'Con una sola mano, pasa el algodón con la cuchara. No pesa: ¡no sabrás si llevas algo!',
      draw: (t) => <SnowSpoon t={t} blind moved={Math.floor(t * 3)} />,
    },
    {
      text: 'A los treinta segundos, cuenten: gana quien pasó más.',
      draw: (t) => (
        <>
          <SnowSpoon t={0} blind={t < 0.4} moved={3} surprise={t > 0.4} />
          <Clock x={290} y={58} t={t}>30 s</Clock>
        </>
      ),
    },
  ],
  'esfera-cuchara': [
    {
      text: 'Lleva la esfera en una cuchara hasta la llegada y regresa.',
      draw: (t) => {
        const u = trip(t);
        const x = mix(60, 235, u);
        const dir = t < 0.5 ? 1 : -1;
        return (
          <>
            <Prop x={290} y={150} size={34}>🏁</Prop>
            <Person x={x} walk={steps(t, 9)} look={dir} right={dir > 0 ? [24, 2] : undefined} left={dir < 0 ? [-24, 2] : undefined} />
            <SpoonBall x={x + dir * 24} y={125} dir={dir} wobble={wave(t, 6) * 1.5} />
          </>
        );
      },
    },
    {
      text: 'Si se te cae, vuelves a la salida.',
      draw: (t) => {
        const fall = during(t, 0.35, 0.55);
        const x = t < 0.6 ? mix(60, 170, during(t, 0, 0.35)) : mix(170, 60, during(t, 0.6, 1));
        return (
          <>
            <Label x={45} y={197} size={12}>Salida</Label>
            <Person x={x} walk={t < 0.35 || t > 0.6 ? steps(t, 6) : 0} look={t < 0.6 ? 1 : -1} right={t < 0.6 ? [24, 2] : [15, 26]} mouth={t > 0.35 && t < 0.6 ? 'open' : 'flat'} />
            {t < 0.6 && <SpoonBall x={x + 24} y={125} dir={1} empty={fall > 0} />}
            {show(fall > 0, <circle cx={mix(210, 235, fall)} cy={mix(116, FLOOR - 7, fall)} r="8" fill={RED} stroke={INK} strokeWidth="2" />)}
          </>
        );
      },
    },
    {
      text: 'Pásasela a tu compañero. Gana el equipo que termine primero.',
      draw: (t) => {
        const u = during(t, 0.35, 0.65);
        return (
          <>
            <Person x={mix(60, 115, during(t, 0, 0.3))} walk={t < 0.3 ? steps(t, 5) : 0} look={1} right={[26, 2]} />
            <Person x={205} color={RED} skin={SKIN} look={-1} left={[-26, 2]} />
            <SpoonBall x={179} y={125} dir={-1} empty={u < 1} />
            <SpoonBall x={mix(86, 141, during(t, 0, 0.3))} y={125} dir={1} empty={u > 0} />
            {show(u > 0 && u < 1, <circle cx={mix(152, 168, u)} cy={116 + hop(u, 12)} r="8" fill={RED} stroke={INK} strokeWidth="2" />)}
          </>
        );
      },
    },
  ],
  pinguinos: [
    {
      text: 'Ponte un globo inflado entre las rodillas.',
      draw: (t) => (
        <>
          <Person x={160} left={[-26, 14]} right={[26, 14]} />
          <Balloon x={160} y={mix(80, 160, during(t, 0.1, 0.6))} size={0.8} />
          <Prop x={250} y={75 + wave(t, 2) * 4} size={34}>🐧</Prop>
        </>
      ),
    },
    {
      text: 'Camina como pingüino hasta la llegada y regresa, sin usar las manos.',
      draw: (t) => {
        const x = mix(55, 240, trip(t));
        return (
          <>
            <Prop x={295} y={150} size={34}>🏁</Prop>
            <g transform={`rotate(${wave(t, 8) * 7} ${x} ${FLOOR})`}>
              <Person x={x} left={[-24, 12]} right={[24, 12]} look={t < 0.5 ? 1 : -1} />
              <Balloon x={x} y={160} size={0.8} />
            </g>
          </>
        );
      },
    },
    {
      text: 'Pasa el globo al siguiente. Si se cae, vuelves a la salida.',
      draw: (t) => {
        const u = during(t, 0.3, 0.6);
        return (
          <>
            <Person x={110} look={1} right={[30, 6]} />
            <Person x={210} skin={SKIN} look={-1} left={u < 1 ? [-30, 6] : [-24, 12]} right={u < 1 ? undefined : [24, 12]} />
            <Balloon x={t < 0.6 ? mix(140, 180, u) : mix(180, 210, during(t, 0.65, 0.85))} y={t < 0.6 ? 118 : mix(118, 160, during(t, 0.65, 0.85))} size={0.8} />
          </>
        );
      },
    },
  ],
  'sacude-caja': [
    {
      text: 'Amarren la caja a la cintura, por atrás, y métanle ocho bolitas.',
      draw: (t) => (
        <>
          <ShakeBox x={130} />
          {range(4).map((i) => {
            const u = during(t, 0.15 + i * 0.18, 0.33 + i * 0.18);
            return show(u > 0 && u < 1, <circle key={i} cx={mix(205, 130, u)} cy={mix(115, 142, u) + hop(u, 25)} r="6" fill={GOLD} stroke={INK} strokeWidth="2" />);
          })}
          <Person x={235} color={GREEN} skin={SKIN} look={-1} left={[-26, 0]} />
        </>
      ),
    },
    {
      text: '¡A saltar y sacudirse para que salgan todas! Sin usar las manos.',
      draw: (t) => (
        <>
          <ShakeBox x={160 + wave(t, 7) * 9} y={FLOOR + hop((t * 7) % 1, 14)} tilt={wave(t, 7) * 9} />
          {range(5).map((i) => {
            const u = during(t, 0.1 + i * 0.17, 0.32 + i * 0.17);
            return show(u > 0, <circle key={i} cx={mix(160, 160 + (i % 2 ? 1 : -1) * (55 + i * 14), u)} cy={mix(140, FLOOR - 4, u) + hop(u, 45)} r="6" fill={GOLD} stroke={INK} strokeWidth="2" />);
          })}
          <Prop x={50} y={60} size={22}>🎶</Prop>
        </>
      ),
    },
    victory('Gana quien saque más bolitas en un minuto.', GREEN),
  ],
  'soplo-globo': [
    {
      text: 'Pongan los vasos en fila al borde de la mesa e infla tu globo.',
      draw: (t) => (
        <>
          <Table x={150} width={150} />
          {range(5).map((i) => <Cup key={i} x={170 + i * 27} y={128} color={RED} />)}
          <Person x={80} look={1} right={[26, -10]} left={[4, -10]} mouth="open" />
          <Balloon x={108} y={104} size={mix(0.3, 1.1, during(t, 0.15, 0.9))} />
        </>
      ),
    },
    {
      text: 'Suelta el aire apuntando a los vasos para botarlos. No vale soplar.',
      draw: (t) => {
        const phase = (t * 2) % 1;
        const fallen = Math.min(5, Math.floor(t * 6));
        return (
          <>
            <Table x={150} width={150} />
            {range(5).map((i) => {
              const u = during(t, (i + 0.4) / 6, (i + 1.3) / 6);
              return <Cup key={i} x={170 + i * 27 + u * 16} y={mix(128, FLOOR + 8, u)} tilt={u * 110} color={RED} />;
            })}
            <Person x={80} look={1} right={[30, 4]} left={[8, 4]} />
            <Balloon x={112} y={112} size={mix(1.1, 0.4, phase)} />
            {range(3).map((i) => <path key={i} d={`M${128 + i * 8 + phase * 14 + fallen * 8} ${108 + i * 7} q8 -5 16 0 t16 0`} stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity={1 - phase * 0.7} />)}
          </>
        );
      },
    },
    victory('Vuelve a inflarlo cuantas veces quieras. Gana quien bote todos primero.', BLUE),
  ],
  'regalo-dos-manos': [
    {
      text: 'Pónganse lado a lado, abrazados por la espalda.',
      draw: (t) => {
        const u = during(t, 0.1, 0.6);
        return (
          <>
            <Person x={mix(80, 140, u)} walk={t < 0.6 ? steps(t, 4) : 0} right={[mix(15, 28, u), mix(26, 6, u)]} look={1} />
            <Person x={mix(240, 180, u)} color={GREEN} skin={SKIN} walk={t < 0.6 ? steps(t, 4) : 0} left={[mix(-15, -28, u), mix(26, 6, u)]} look={-1} />
            {show(t > 0.65, <Prop x={160} y={62}>❤️</Prop>)}
          </>
        );
      },
    },
    {
      text: 'Cada quien usa solo su mano libre para envolver la caja.',
      draw: (t) => {
        const u = during(t, 0.1, 0.9);
        return (
          <>
            <Person x={138} left={[-6 + wave(t, 4) * 6, 24]} right={[28, 4]} mouth="flat" />
            <Person x={182} color={GREEN} skin={SKIN} right={[6 + wave(t, 5) * 6, 24]} left={[-28, 4]} mouth="open" />
            <Table x={90} width={140} top={150} />
            <rect x="135" y="122" width="50" height="28" fill="#c9a877" stroke={INK} strokeWidth="2" />
            <rect x="135" y="122" width={50 * u} height="28" fill={RED} stroke={INK} strokeWidth="2" transform={`rotate(${(1 - u) * wave(t, 3) * 5} 135 150)`} />
            {show(u > 0.95, <path d="M160 122 V150 M135 136 H185" stroke={GOLD} strokeWidth="4" />)}
          </>
        );
      },
    },
    victory('Gana la pareja que termine primero sin dejar huecos.', GOLD, (t) => <Prop x={160} y={135 + hop((t * 4) % 1, 16)}>🎁</Prop>),
  ],
  'bota-bolitas': [
    {
      text: 'Pon seis vasos boca abajo, con una bolita encima de cada uno.',
      draw: (t) => (
        <>
          <Table x={130} width={176} />
          {range(6).map((i) => show(t > 0.05 + i * 0.06, <Cup key={i} x={150 + i * 27} y={128} color={RED} />))}
          {range(6).map((i) => show(t > 0.4 + i * 0.07, <Ball key={i} x={150 + i * 27} y={102} />))}
          <Person x={75} look={1} right={[30, -4]} />
        </>
      ),
    },
    {
      text: 'Infla tu globo y bota las bolitas solo con el aire. No vale soplar.',
      draw: (t) => {
        const phase = (t * 3) % 1;
        return (
          <>
            <Table x={130} width={176} />
            {range(6).map((i) => <Cup key={i} x={150 + i * 27} y={128} color={RED} />)}
            {range(6).map((i) => {
              const u = during(t, 0.08 + i * 0.14, 0.24 + i * 0.14);
              return <Ball key={i} x={150 + i * 27 + u * 14} y={mix(102, FLOOR + 6, u) - Math.sin(u * Math.PI) * 14} />;
            })}
            <Person x={70} look={1} right={[30, -8]} left={[8, -4]} />
            <Balloon x={104} y={98} size={mix(1.1, 0.45, phase)} />
            <Wind x={122} y={96} phase={phase} />
          </>
        );
      },
    },
    {
      text: 'Cuando no quede ninguna, apila tus vasos. ¡Gana quien termine primero!',
      draw: (t) => {
        const [done, u] = laps(Math.min(1, t * 1.25), 5);
        const cupX = (i: number) => 177 + i * 27;
        const move = during(u, 0.3, 1);
        return (
          <>
            <Table x={130} width={176} />
            {range(done + 1).map((i) => <Cup key={`s${i}`} x={150} y={128 - i * 6} color={RED} />)}
            {range(5).slice(done).map((i) => <Cup key={i} x={i === done ? mix(cupX(i), 150, move) : cupX(i)} y={i === done ? mix(128, 122 - done * 6, move) - Math.sin(move * Math.PI) * 26 : 128} color={RED} />)}
            <Person x={95} look={1} {...(done >= 5 ? { left: [-20, -26] as const, right: [20, -26] as const, mouth: 'open' as const } : { right: [34, 0 + wave(t, 5) * 4] as const })} />
          </>
        );
      },
    },
  ],
  'torre-globo': [
    {
      text: 'Mete el globo en un vaso e ínflalo hasta que quede sujeto.',
      draw: (t) => {
        const size = mix(0.35, 1, during(t, 0.2, 0.85));
        return (
          <>
            <Table x={110} width={180} />
            {range(4).map((i) => <Cup key={i} x={182 + i * 28} up y={128} color={RED} />)}
            <Balloon x={145} y={mix(110, 98, size)} size={size} />
            <Cup x={145} up y={128} color={RED} />
            <Person x={85} look={1} right={[mix(26, 34, size), -12]} mouth="open" />
          </>
        );
      },
    },
    {
      text: 'Levanta el vaso con el globo y ponlo sobre otro. ¡No toques los vasos!',
      draw: (t) => {
        const lift = during(t, 0.1, 0.35);
        const across = during(t, 0.35, 0.65);
        const down = during(t, 0.65, 0.85);
        const x = mix(145, 210, across);
        const y = mix(128, 90, lift) + down * 32;
        return (
          <>
            <Table x={110} width={180} />
            {range(2).map((i) => <Cup key={i} x={238 + i * 28} up y={128} color={RED} />)}
            <Balloon x={x} y={y - 28} />
            <Cup x={x} up y={y} color={RED} />
            <Cup x={210} up y={128} color={RED} />
            <Person x={mix(105, 170, across)} y={FLOOR} walk={across > 0 && across < 1 ? steps(t, 5) : 0} look={1} right={[26, y - 150]} />
          </>
        );
      },
    },
    victory('Suelta el aire y sigue con el siguiente. Gana quien apile sus cinco vasos primero.', RED, () => range(5).map((i) => <Cup key={i} x={205} y={FLOOR - i * 6} up color={GOLD} />)),
  ],
  'tren-globos': [
    {
      text: 'Hagan una fila y pongan un globo entre cada persona.',
      draw: (t) => <Train x={250} t={0} balloons={Math.floor(t * 5)} />,
    },
    {
      text: 'Sin usar las manos, caminen juntos hasta la llegada.',
      draw: (t) => (
        <>
          <Prop x={300} y={165}>🏁</Prop>
          <Train x={mix(190, 275, during(t, 0.05, 0.95))} t={t} balloons={2} />
        </>
      ),
    },
    victory('Si un globo se cae, vuelven a la salida. ¡Gana el tren que llegue primero!', BLUE, () => <Balloon x={205} y={155} color={RED} />),
  ],
  'rio-vasos': [
    {
      text: 'Llenen de agua seis vasos en fila y pongan la bolita en el primero.',
      draw: (t) => (
        <>
          <Person x={60} look={1} right={[26, 4]} />
          <River fill={Math.floor(t * 9)} />
          {show(t > 0.7, <Ball x={110} y={mix(70, 106, during(t, 0.7, 0.85))} />)}
        </>
      ),
    },
    {
      text: 'Sopla para que la bolita salte de un vaso al siguiente. ¡Sin manos!',
      draw: (t) => {
        const [done, u] = laps(Math.min(1, t * 1.1), 5);
        const jump = during(u, 0.4, 1);
        const x = 110 + (done + jump) * 32;
        return (
          <>
            <Person x={x - 38} look={1} tilt={6} walk={steps(t, 5)} mouth="open" />
            <River fill={6} />
            {show(u > 0.1 && u < 0.75, <Wind x={x - 22} y={92} phase={u} short />)}
            <Ball x={x} y={106 - Math.sin(jump * Math.PI) * 16} />
          </>
        );
      },
    },
    victory('Si se cae, vuelve al primer vaso. Gana quien llegue primero al último.', GREEN),
  ],
  'pica-bolita': [
    {
      text: 'Pongan seis vasos juntos en la mesa y párense en el otro extremo.',
      draw: (t) => (
        <>
          <Person x={mix(150, 40, during(t, 0.4, 0.85))} walk={t > 0.4 && t < 0.85 ? steps(t, 5) : 0} look={t < 0.8 ? -1 : 1} />
          <Table x={75} width={230} />
          {range(6).map((i) => show(t > 0.05 + i * 0.05, <Cup key={i} x={CATCH_X[i]!} up y={i > 2 ? 132 : 126} color={RED} />))}
        </>
      ),
    },
    {
      text: 'La bolita debe picar una vez en la mesa antes de caer en un vaso.',
      draw: (t) => {
        const [done, u] = laps(t, 3);
        const fly = Math.max(0, (u - 0.15) / 0.85);
        const target = CATCH_X[done] ?? CATCH_X[0]!;
        const first = fly < 0.45;
        const v = first ? fly / 0.45 : (fly - 0.45) / 0.55;
        return (
          <>
            <Person x={40} look={1} right={u < 0.15 || done === 3 ? [16, -20] : [30, -6]} />
            <Table x={75} width={230} />
            {show(done < 3, <Ball x={first ? mix(68, 160, v) : mix(160, target, v)} y={first ? mix(110, 122, v * v) : mix(122, 106, v) + hop(v, 44)} />)}
            {range(done).map((i) => <Ball key={i} x={CATCH_X[i]!} y={106} />)}
            {range(6).map((i) => <Cup key={i} x={CATCH_X[i]!} up y={i > 2 ? 132 : 126} color={RED} />)}
            {show(done < 3 && fly > 0.42 && fly < 0.75, <Say x={160} y={104} width={64}>¡Pica!</Say>)}
          </>
        );
      },
    },
    victory('Gana quien enceste más bolitas en un minuto.', GREEN),
  ],
  'voltea-bolita': [
    {
      text: 'Pongan los vasos boca abajo, con una bolita encima de cada uno.',
      draw: (t) => (
        <>
          <Table x={110} width={190} />
          {range(5).map((i) => show(t > 0.05 + i * 0.08, <Cup key={i} x={135 + i * 35} y={128} color={BLUE} />))}
          {range(5).map((i) => show(t > 0.45 + i * 0.08, <Ball key={i} x={135 + i * 35} y={102} />))}
          <Person x={65} look={1} right={[28, 0]} />
        </>
      ),
    },
    {
      text: 'Con una sola mano, voltea el vaso para que la bolita caiga adentro.',
      draw: (t) => {
        const [done, u] = laps(t, 3);
        const flip = during(u, 0.2, 0.75);
        const x = 135 + done * 35;
        return (
          <>
            <Person x={mix(80, 150, t)} look={1} right={[28, -4 - Math.sin(flip * Math.PI) * 18]} left={[-13, 14]} />
            <Table x={110} width={190} />
            {range(5).map((i) =>
              i === done ? (
                <g key={i}>
                  <Ball x={x} y={mix(102, 110, flip) - Math.sin(flip * Math.PI) * 48} />
                  <FlipCup x={x} y={118 - Math.sin(flip * Math.PI) * 14} turn={180 - flip * 180} color={BLUE} />
                </g>
              ) : (
                <g key={i}>
                  <Ball x={135 + i * 35} y={i < done ? 110 : 102} />
                  <Cup x={135 + i * 35} y={128} up={i < done} color={BLUE} />
                </g>
              ),
            )}
          </>
        );
      },
    },
    victory('Si se cae, inténtalo de nuevo. Gana el equipo que termine su fila primero.', BLUE),
  ],
  'atrapa-bolita': [
    {
      text: 'En parejas: una persona lanza las bolitas y la otra tiene un vaso.',
      draw: (t) => (
        <>
          <Person x={70} look={1} right={[22, 6]} />
          {show(t > 0.2, <Ball x={96} y={122} />)}
          <Person x={250} color={GREEN} skin={SKIN} look={-1} left={[-24, 2]} />
          {show(t > 0.45, <Cup x={224} y={130} up color={RED} />)}
        </>
      ),
    },
    {
      text: 'Atrápalas en el aire con el vaso, sin usar la otra mano.',
      draw: (t) => {
        const [done, u] = laps(t, 3);
        const fly = Math.max(0, (u - 0.15) / 0.85);
        const catchX = 224 + [0, -16, 10, 0][done]!;
        const moved = mix(done ? 224 + [0, -16, 10][done - 1]! : 224, catchX, during(u, 0.2, 0.8));
        return (
          <>
            <Person x={70} look={1} right={u < 0.15 ? [10, -26] : [28, -8]} />
            <Person x={moved + 26} color={GREEN} skin={SKIN} look={-1} left={[-24, -14]} right={[13, 14]} walk={steps(t, 3)} mouth="open" />
            {show(done < 3, <Ball x={mix(92, catchX, fly)} y={mix(98, 92, fly) + hop(fly, 46)} />)}
            <Cup x={moved} y={114} up color={RED} />
            {show(done > 0, <Label x={224} y={56} size={24} color={GREEN}>{`+${done}`}</Label>)}
          </>
        );
      },
    },
    victory('Gana la pareja que atrape más bolitas en un minuto.', GREEN),
  ],
  'tres-raya': [
    {
      text: 'Marquen con cinta un cuadro de tres por tres. Cada equipo usa vasos de su color.',
      draw: (t) => (
        <>
          <Board lines={during(t, 0.05, 0.6)} />
          {range(4).map((i) => show(t > 0.5 + i * 0.08, <Cup key={i} x={24 + i * 20} y={170} color={RED} />))}
          {range(4).map((i) => show(t > 0.5 + i * 0.08, <Cup key={i} x={236 + i * 20} y={170} color={GREEN} />))}
        </>
      ),
    },
    {
      text: 'Pon el vaso al borde de la mesa y dale un toquecito: debe caer boca abajo.',
      draw: (t) => {
        const u = during(t, 0.35, 0.7);
        const tap = during(t, 0.2, 0.35) - during(t, 0.35, 0.55);
        return (
          <>
            <Table x={140} width={160} />
            <FlipCup x={mix(142, 190, u)} y={118 - Math.sin(u * Math.PI) * 52} turn={u * 180} color={RED} />
            <Person x={95} look={1} right={[34, 20 - tap * 14]} mouth={t > 0.7 ? 'open' : 'flat'} left={t > 0.75 ? [-20, -26] : undefined} />
            {show(t > 0.75, <Say x={190} y={98} width={64}>¡Eso!</Say>)}
          </>
        );
      },
    },
    {
      text: 'Cada vez que lo logres, ocupa un casillero. ¡Gana quien haga tres en línea!',
      draw: (t) => (
        <>
          <Person x={45} look={1} {...(t > 0.75 ? { left: [-18, -26] as const, right: [18, -26] as const, mouth: 'open' as const } : {})} />
          <Person x={275} color={GREEN} skin={SKIN} look={-1} />
          <Board lines={1} moves={Math.floor(t * 9)} won={t > 0.72} />
        </>
      ),
    },
  ],
  'vaso-viajero': [
    {
      text: 'Cada quien tiene una columna de vasos, con uno de otro color arriba.',
      draw: (t) => (
        <>
          <Person x={85} look={1} right={[26, 6]} />
          <Person x={235} color={GREEN} skin={SKIN} look={-1} left={[-26, 6]} />
          <Table x={95} width={130} top={140} />
          <Column x={128} count={Math.floor(t * 10)} marked={6} />
          <Column x={192} count={Math.floor(t * 10)} marked={6} />
        </>
      ),
    },
    {
      text: 'Cambiando de mano, pasa el vaso de arriba hacia abajo, una y otra vez.',
      draw: (t) => {
        const [done, u] = laps(Math.min(1, t * 1.08), 7);
        const side = done % 2 ? 1 : -1;
        const move = during(u, 0.1, 0.9);
        const arc = Math.sin(move * Math.PI);
        return (
          <>
            <Person x={75} look={1} left={side < 0 ? [6 - arc * 14, 22] : [6, 8]} right={side > 0 ? [18 + arc * 14, 22] : [18, 8]} mouth={done === 7 ? 'open' : 'flat'} />
            {/* La columna, en grande y a un lado para que se vea el cambio */}
            <g transform="translate(215 160) scale(1.7)">
              {done === 7 ? (
                <Column x={0} y={0} count={7} marked={6} />
              ) : (
                <>
                  <Column x={0} y={0} count={6} marked={done - 1} />
                  <Cup x={side * arc * 32} y={mix(-36, 8, move)} color={done === 0 ? GOLD : RED} />
                </>
              )}
            </g>
          </>
        );
      },
    },
    victory('¡Gana quien logre primero que el vaso de color vuelva arriba!', RED, () => <Column x={205} count={7} marked={6} />),
  ],
  'globos-pies': [
    {
      text: 'Cada quien se amarra un globo al tobillo.',
      draw: (t) =>
        [70, 160, 250].map((x, i) => (
          <g key={x}>
            {show(t > 0.15 + i * 0.2, <path d={`M${x + 6} 174 L${x + 28} 172`} stroke={INK} strokeWidth="2" />)}
            <Person x={x} color={[RED, GREEN, BLUE][i]} skin={i === 1 ? SKIN : undefined} />
            {show(t > 0.15 + i * 0.2, <Balloon x={x + 34} y={160} color={[RED, GREEN, BLUE][i]} size={0.8} />)}
          </g>
        )),
    },
    {
      text: 'Intenta pisar los globos ajenos y cuida el tuyo. ¡Sin empujar!',
      draw: (t) => {
        const u = during(t, 0.15, 0.45);
        const x = mix(60, 178, u);
        return (
          <>
            <Balloon x={x - 34} y={160} color={RED} size={0.8} />
            <path d={`M${x - 6} 174 L${x - 28} 172`} stroke={INK} strokeWidth="2" />
            <Person x={x} y={FLOOR + hop(u, 26)} look={1} left={[-22, -8]} right={[22, -8]} mouth="open" />
            {show(t < 0.45, <Balloon x={200} y={160} color={GREEN} size={0.8} />)}
            <Pop x={200} y={154} t={t} at={0.45} />
            <Person x={245} color={GREEN} skin={SKIN} look={-1} mouth={t > 0.45 ? 'open' : 'smile'} left={t > 0.45 ? [-14, -20] : undefined} right={t > 0.45 ? [14, -20] : undefined} />
          </>
        );
      },
    },
    victory('Si revienta el tuyo, sales. ¡Gana el último globo entero!', RED, () => <Balloon x={192} y={160} size={0.8} color={RED} />),
  ],

  // ------------------------------------------------------------ En la app
  mimica: [
    {
      text: 'Toma el teléfono y mira tu palabra en secreto.',
      draw: (t) => (
        <>
          <Person x={95} look={1} right={[30, 0]} mouth={t > 0.5 ? 'open' : 'flat'} />
          <Phone x={175} y={98} scale={1.3} screen="#fff">
            <Prop x={0} y={-6} size={26}>🐧</Prop>
            <Label x={0} y={24} size={9}>Pingüino</Label>
          </Phone>
          <Person x={275} color={GREEN} skin={SKIN} back />
        </>
      ),
    },
    {
      text: 'Actúala sin hablar ni hacer sonidos.',
      draw: (t) => (
        <>
          <g transform={`rotate(${wave(t, 5) * 8} 100 ${FLOOR})`}>
            <Person x={100} left={[-22, 16]} right={[22, 16]} mouth="flat" />
          </g>
          <Prop x={100} y={60}>🤐</Prop>
          <Person x={215} color={GREEN} skin={SKIN} look={-1} />
          <Person x={270} color={BLUE} look={-1} />
          {show(t > 0.4, <Say x={235} y={74} width={90}>{t < 0.7 ? '¿Un pato?' : '¡Pingüino!'}</Say>)}
        </>
      ),
    },
    {
      text: 'Si adivinan, toca «¡Adivinaron!» y sale otra. ¡El tiempo corre!',
      draw: (t) => (
        <>
          <Phone x={160} y={102} scale={1.5} screen="#fff">
            <Prop x={0} y={-10} size={24}>{['🐧', '🎅', '🦌', '🎁'][Math.min(3, Math.floor(t * 4))]!}</Prop>
            <rect x="-20" y="12" width="40" height="13" rx="4" fill={GOLD} stroke={INK} strokeWidth="1" />
            <Label x={0} y={20.5} size={5}>¡Adivinaron!</Label>
          </Phone>
          <Prop x={184} y={156 - Math.abs(wave(t, 2)) * 8} size={24}>👆</Prop>
          <Clock x={60} y={85} t={t}>60 s</Clock>
          <Label x={260} y={105} size={40} color={GREEN}>{`+${Math.min(3, Math.floor(t * 4))}`}</Label>
        </>
      ),
    },
  ],
  trivia: [
    {
      text: 'Alguien lee la pregunta en voz alta.',
      draw: (t) => (
        <>
          <Person x={80} look={1} right={[20, -2]} mouth={wave(t, 7) > 0 ? 'open' : 'smile'} />
          <Phone x={106} y={114} scale={0.45} />
          <Say x={95} y={74} width={208} size={12}>¿De qué país es el panetón?</Say>
          <Person x={220} color={GREEN} skin={SKIN} look={-1} />
          <Person x={275} color={BLUE} look={-1} />
        </>
      ),
    },
    {
      text: 'El equipo de turno conversa y elige una respuesta.',
      draw: (t) => (
        <>
          <Person x={55} color={GREEN} skin={SKIN} look={1} mouth={wave(t, 4) > 0 ? 'open' : 'smile'} />
          <Person x={110} color={GREEN} look={-1} mouth={wave(t, 4) < 0 ? 'open' : 'smile'} />
          <Phone x={230} y={104} scale={1.5} screen="#fff">
            {['Perú', 'Italia', 'España'].map((a, i) => (
              <g key={a}>
                <rect x="-18" y={-28 + i * 20} width="36" height="15" rx="4" fill={i === 1 && t > 0.6 ? GREEN : '#e1e6f0'} stroke={INK} strokeWidth="1" />
                <Label x={0} y={-17.5 + i * 20} size={8} color={i === 1 && t > 0.6 ? '#fff' : INK}>{a}</Label>
              </g>
            ))}
          </Phone>
          <Prop x={mix(300, 250, during(t, 0.2, 0.6))} y={mix(170, 118, during(t, 0.2, 0.6))} size={24}>👆</Prop>
        </>
      ),
    },
    victory('Cada acierto suma un punto para el equipo.', GREEN),
  ],
  impostor: [
    {
      text: 'El teléfono pasa por todos. Cada quien ve la palabra secreta… menos el impostor.',
      draw: (t) => {
        const i = Math.min(3, Math.floor(t * 4));
        return (
          <>
            {range(4).map((p) => <Person key={p} x={45 + p * 76} color={[RED, GREEN, BLUE, GOLD][p]} skin={p % 2 ? SKIN : undefined} right={p === i ? [16, 0] : undefined} />)}
            <Phone x={64 + i * 76} y={122} scale={0.45} />
            <Say x={45 + i * 76} y={74} width={88}>{i === 2 ? '🕵️ Impostor' : '🦌 Reno'}</Say>
          </>
        );
      },
    },
    {
      text: 'Por turnos, digan una sola palabra relacionada, sin delatar el secreto.',
      draw: (t) => {
        const i = Math.min(3, Math.floor(t * 4));
        return (
          <>
            {range(4).map((p) => <Person key={p} x={45 + p * 76} color={[RED, GREEN, BLUE, GOLD][p]} skin={p % 2 ? SKIN : undefined} mouth={p === i ? 'open' : 'smile'} look={Math.sign(i - p)} />)}
            <Say x={45 + i * 76} y={74} width={80}>{['Trineo', 'Cuernos', 'Mmm… ¿frío?', 'Rodolfo'][i]!}</Say>
          </>
        );
      },
    },
    {
      text: 'A la cuenta de tres, todos señalan a quien creen que es el impostor.',
      draw: (t) => {
        const u = during(t, 0.4, 0.5);
        return (
          <>
            {range(4).map((p) => {
              const aim = Math.sign(2 - p);
              return <Person key={p} x={45 + p * 76} color={[RED, GREEN, BLUE, GOLD][p]} skin={p % 2 ? SKIN : undefined} look={aim} right={aim > 0 ? [mix(15, 34, u), mix(26, 0, u)] : p === 2 ? [mix(15, 18, u), mix(26, -22, u)] : undefined} left={aim < 0 ? [mix(-15, -34, u), mix(26, 0, u)] : p === 2 ? [mix(-15, -18, u), mix(26, -22, u)] : undefined} mouth={p === 2 && u > 0 ? 'open' : 'smile'} />;
            })}
            {t < 0.4 ? <Label x={160} y={60} size={30}>{String(1 + Math.floor(t / 0.134))}</Label> : <Prop x={197} y={55} size={30}>🕵️</Prop>}
          </>
        );
      },
    },
  ],
  bingo: [
    {
      text: 'Un teléfono canta las figuras. Los demás abren su cartilla en el suyo.',
      draw: (t) => (
        <>
          <Person x={65} look={1} right={[22, 0]} mouth={wave(t, 5) > 0 ? 'open' : 'smile'} />
          <Phone x={95} y={112} scale={0.5} />
          <Say x={80} y={74} width={84}>{t < 0.5 ? '¡Reno!' : '¡Campana!'}</Say>
          {[195, 265].map((x, i) => (
            <g key={x}>
              <Person x={x} color={i ? BLUE : GREEN} skin={i ? undefined : SKIN} right={[14, 6]} left={[-14, 6]} />
              <Phone x={x} y={136} scale={0.5} screen={RED} />
            </g>
          ))}
        </>
      ),
    },
    {
      text: 'Toca en tu cartilla cada figura que salga.',
      draw: (t) => <BingoCard marked={[5, 0, 6, 4].slice(0, Math.floor(t * 4.6))} />,
    },
    {
      text: 'Al completar una línea de cuatro, grita: ¡bingo!',
      draw: (t) => (
        <>
          <BingoCard marked={t < 0.35 ? [0, 4, 5, 6] : [0, 4, 5, 6, 7]} x={-70} line={t >= 0.35} />
          <Person x={260} y={FLOOR + (t > 0.4 ? hop((t * 5) % 1, 14) : 0)} left={t > 0.4 ? [-18, -26] : undefined} right={t > 0.4 ? [18, -26] : undefined} mouth={t > 0.4 ? 'open' : 'smile'} />
          {show(t > 0.45, <Say x={258} y={62} width={86} size={16}>¡BINGO!</Say>)}
        </>
      ),
    },
  ],
  retos: [
    {
      text: 'La app elige a alguien al azar. Nadie repite hasta que pasen todos.',
      draw: (t) => {
        const i = t < 0.65 ? Math.floor(t * 18) % 4 : 2;
        return (
          <>
            {range(4).map((p) => <Person key={p} x={45 + p * 76} color={[RED, GREEN, BLUE, GOLD][p]} skin={p % 2 ? SKIN : undefined} mouth={t > 0.65 && p === 2 ? 'open' : 'smile'} />)}
            <Prop x={45 + i * 76} y={58} size={28}>👇</Prop>
          </>
        );
      },
    },
    {
      text: 'Escoge: ¿un reto o una pregunta?',
      draw: (t) => (
        <>
          <Person x={160} left={[-24, -6 + wave(t, 2) * 10]} right={[24, -6 - wave(t, 2) * 10]} look={wave(t, 1.5)} />
          <Prop x={75} y={110} size={48 + wave(t, 2) * 6}>🔥</Prop>
          <Label x={75} y={160} size={16}>Reto</Label>
          <Prop x={245} y={110} size={48 - wave(t, 2) * 6}>💬</Prop>
          <Label x={245} y={160} size={16}>Pregunta</Label>
        </>
      ),
    },
    {
      text: 'Si cumple, suma un punto para su equipo y sigue otra persona.',
      draw: (t) => (
        <>
          <g transform={`rotate(${wave(t, 4) * 10} 160 ${FLOOR})`}>
            <Person x={160} left={[-26, wave(t, 4) * 14]} right={[26, -wave(t, 4) * 14]} mouth="open" />
          </g>
          {[60, 260].map((x, i) => <Person key={x} x={x} color={i ? GOLD : GREEN} skin={i ? undefined : SKIN} look={i ? -1 : 1} left={[-6 - Math.abs(wave(t, 5)) * 8, 12]} right={[6 + Math.abs(wave(t, 5)) * 8, 12]} />)}
          {show(t > 0.5, <Label x={215} y={mix(90, 60, during(t, 0.5, 0.8))} size={26} color={GREEN}>+1</Label>)}
        </>
      ),
    },
  ],
};

// ---------------------------------------------------------------- Dibujos de un solo juego

/** Cara en primer plano; la galleta va en (x, y) desde el centro de la cara. */
function CookieFace({ x, y, wiggle = 0, bite = 0 }: { x: number; y: number; wiggle?: number; bite?: number }) {
  return (
    <g transform={`translate(160 118) rotate(${wiggle * 5})`}>
      <circle r="62" fill="#e8b48a" stroke={INK} strokeWidth="3" />
      <path d="M-56 -34 Q-20 -112 66 -72 L52 -36 Z" fill={RED} stroke={INK} strokeWidth="3" />
      <rect x="-62" y="-48" width="124" height="15" rx="7.5" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx="68" cy="-70" r="11" fill="#fff" stroke={INK} strokeWidth="3" />
      {[-24, 24].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="-10" r="10" fill="#fff" stroke={INK} strokeWidth="2" />
          <circle cx={cx + (x - cx) * 0.08} cy={-10 + (y + 10) * 0.1} r="5" fill={INK} />
        </g>
      ))}
      {bite > 0.9 ? <path d="M-18 28 Q0 46 18 28" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" /> : <ellipse cx="0" cy="34" rx="16" ry={10 + Math.abs(wiggle) * 3} fill="#7a1f1f" stroke={INK} strokeWidth="3" />}
      {bite < 0.9 && (
        <g transform={`translate(${x} ${y + 4}) scale(${1 - bite * 0.7})`}>
          <circle r="15" fill="#c98d45" stroke={INK} strokeWidth="2" />
          {[[-6, -4], [5, -6], [2, 5], [-5, 7]].map(([cx, cy]) => <circle key={`${cx}`} cx={cx} cy={cy} r="2.5" fill="#5b3a21" />)}
        </g>
      )}
      {bite > 0.9 && <Prop x={84} y={-20}>😋</Prop>}
    </g>
  );
}

function Bowl({ x, y, balls }: { x: number; y: number; balls: number }) {
  return (
    <>
      {range(balls).map((i) => <circle key={i} cx={x - 14 + (i % 4) * 9} cy={y - 20 - Math.floor(i / 4) * 7} r="6" fill="#fff" stroke="#9aa7bd" strokeWidth="1.5" />)}
      <path d={`M${x - 24} ${y - 20} H${x + 24} Q${x + 20} ${y} ${x} ${y} Q${x - 20} ${y} ${x - 24} ${y - 20} Z`} fill={BLUE} stroke={INK} strokeWidth="2" />
    </>
  );
}

function SnowSpoon({ t, blind, moved, surprise }: { t: number; blind: boolean; moved: number; surprise?: boolean }) {
  const u = (t * 3) % 1;
  const handX = 160 + (t === 0 ? 0 : mix(-32, 32, trip(u)));
  const lift = t === 0 ? 0 : -Math.sin(u * Math.PI * 2) * 6;
  return (
    <>
      <Person x={160} blind={blind} left={[-8, 30]} right={[handX - 160, 14 + lift]} mouth={surprise ? 'open' : 'smile'} />
      <Table x={80} width={160} top={150} />
      <Bowl x={112} y={150} balls={7 - moved} />
      <Bowl x={208} y={150} balls={moved} />
      <Prop x={handX + 4} y={137 + lift - 57 + 45} size={24} tilt={90}>🥄</Prop>
      {t > 0 && u < 0.5 && u > 0.08 && <circle cx={handX} cy={114 + lift} r="6" fill="#fff" stroke="#9aa7bd" strokeWidth="1.5" />}
    </>
  );
}

/** Cuchara tomada en (x, y), con la esfera en la punta. */
function SpoonBall({ x, y, dir, wobble = 0, empty }: { x: number; y: number; dir: number; wobble?: number; empty?: boolean }) {
  return (
    <>
      <path d={`M${x} ${y} H${x + dir * 14}`} stroke="#8791a5" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx={x + dir * 18} cy={y} rx="9" ry="4" fill="#c3cadb" stroke={INK} strokeWidth="1.5" />
      {!empty && <circle cx={x + dir * 18 + wobble} cy={y - 9} r="8" fill={RED} stroke={INK} strokeWidth="2" />}
    </>
  );
}

/** Persona de espaldas con la caja amarrada a la cintura. */
function ShakeBox({ x, y = FLOOR, tilt = 0 }: { x: number; y?: number; tilt?: number }) {
  return (
    <Person x={x} y={y} tilt={tilt} back left={[-24, -10]} right={[24, -10]}>
      <path d="M-11 -38 H11" stroke={INK} strokeWidth="3" />
      <rect x="-15" y="-46" width="30" height="18" rx="2" fill="#c9a877" stroke={INK} strokeWidth="2" />
      <ellipse cx="0" cy="-37" rx="8" ry="4" fill={INK} />
    </Person>
  );
}

const BINGO_FACES = ['🎄', '🎁', '⭐', '🕯️', '🦌', '🔔', '⛄', '🍪', '🧦', '👼', '🛷', '🌙'];

function BingoCard({ marked, x = 0, line }: { marked: number[]; x?: number; line?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="78" y="34" width="164" height="126" rx="10" fill={RED} stroke={INK} strokeWidth="3" />
      {BINGO_FACES.map((face, i) => {
        const cx = 84 + (i % 4) * 39;
        const cy = 40 + Math.floor(i / 4) * 39;
        const on = marked.includes(i);
        return (
          <g key={face}>
            <rect x={cx} y={cy} width="35" height="35" rx="6" fill={on ? (line && i >= 4 && i < 8 ? GOLD : GREEN) : '#fff'} stroke={INK} strokeWidth="2" />
            <Prop x={cx + 17.5} y={cy + 18} size={20}>{face}</Prop>
          </g>
        );
      })}
      {!line && marked.length > 0 && <Prop x={112 + (marked.at(-1)! % 4) * 39} y={72 + Math.floor(marked.at(-1)! / 4) * 39} size={24}>👆</Prop>}
    </g>
  );
}
