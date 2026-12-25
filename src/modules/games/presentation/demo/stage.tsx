/**
 * Utilería de las animaciones: personajes y objetos dibujados en SVG, en un escenario
 * de 320 × 200. Todo depende de `t` (0 → 1, avance de la escena): sin estado ni relojes,
 * así se puede pausar, retroceder o mostrar quieto.
 */
import type { ReactNode } from 'react';

export const FLOOR = 180;
export const INK = '#0f1e38';
export const RED = '#de4343';
export const GREEN = '#1f8a55';
export const GOLD = '#f2b824';
export const BLUE = '#2f8ee0';

const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** Avance suave de 0 a 1 mientras `t` va de `from` a `to`. */
export const during = (t: number, from: number, to: number) => {
  const u = clamp((t - from) / (to - from));
  return u * u * (3 - 2 * u);
};
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
/** Vaivén entre -1 y 1, `times` veces por escena. */
export const wave = (t: number, times: number) => Math.sin(t * times * Math.PI * 2);
/** Altura de un salto (hacia arriba es negativo). */
export const hop = (u: number, height: number) => -height * 4 * u * (1 - u);

type Point = [number, number];

interface PersonProps {
  x: number;
  y?: number;
  color?: string;
  skin?: string;
  scale?: number;
  /** Manos, medidas desde los hombros: [derecha, abajo]. */
  left?: Point;
  right?: Point;
  /** Fase del paso; 0 = quieto. */
  walk?: number;
  tilt?: number;
  hat?: boolean;
  blind?: boolean;
  /** De espaldas (sin cara). */
  back?: boolean;
  sit?: boolean;
  mouth?: 'smile' | 'open' | 'flat';
  /** Hacia dónde mira: -1 izquierda, 1 derecha. */
  look?: number;
  children?: ReactNode;
}

export function Person({ x, y = FLOOR, color = RED, skin = '#e8b48a', scale = 1, left = [-15, 26], right = [15, 26], walk = 0, tilt = 0, hat = true, blind, back, sit, mouth = 'smile', look = 0, children }: PersonProps) {
  const step = Math.sin(walk) * 10;
  const drop = sit ? 16 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <g stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none">
        {sit ? <path d="M-5 -16 L-15 -4 M5 -16 L15 -4" /> : <path d={`M-4 -32 L${-6 + step} -3 M4 -32 L${6 - step} -3`} />}
      </g>
      <g transform={`translate(0 ${drop})`}>
        <rect x="-11" y="-64" width="22" height="36" rx="9" fill={color} stroke={INK} strokeWidth="2" />
        {/* Los brazos llevan un borde oscuro para distinguirse del cuerpo */}
        <path d={`M-9 -57 L${left[0]} ${-57 + left[1]} M9 -57 L${right[0]} ${-57 + right[1]}`} stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d={`M-9 -57 L${left[0]} ${-57 + left[1]} M9 -57 L${right[0]} ${-57 + right[1]}`} stroke={color} strokeWidth="5" strokeLinecap="round" />
        <circle cx={left[0]} cy={-57 + left[1]} r="4.5" fill={skin} stroke={INK} strokeWidth="1.5" />
        <circle cx={right[0]} cy={-57 + right[1]} r="4.5" fill={skin} stroke={INK} strokeWidth="1.5" />
        <circle cx="0" cy="-78" r="15" fill={back ? '#5b3a21' : skin} stroke={INK} strokeWidth="2" />
        {!back && (
          <>
            {!blind && (
              <>
                <circle cx={-5 + look * 4} cy="-79" r="2" fill={INK} />
                <circle cx={5 + look * 4} cy="-79" r="2" fill={INK} />
              </>
            )}
            {mouth === 'open' ? (
              <ellipse cx={look * 4} cy="-71" rx="3" ry="3.5" fill={INK} />
            ) : (
              <path d={mouth === 'flat' ? `M${-4 + look * 4} -71 h8` : `M${-5 + look * 4} -73 q5 5 10 0`} stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
            )}
          </>
        )}
        {blind && <rect x="-16" y="-84" width="32" height="9" rx="3" fill={BLUE} stroke={INK} strokeWidth="1.5" />}
        {hat && (
          <g stroke={INK} strokeWidth="1.5">
            <path d="M-13 -89 Q-4 -113 17 -98 L13 -89 Z" fill={RED} />
            <rect x="-15" y="-92" width="30" height="7" rx="3.5" fill="#fff" />
            <circle cx="18" cy="-97" r="4.5" fill="#fff" />
          </g>
        )}
        {children}
      </g>
    </g>
  );
}

/** Vaso: boca abajo, o boca arriba con `up`. `y` es donde se apoya. */
export function Cup({ x, y = FLOOR, color = RED, up, tilt = 0, scale = 1 }: { x: number; y?: number; color?: string; up?: boolean; tilt?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
      <path d={up ? 'M-9 -20 L9 -20 L6 0 L-6 0 Z' : 'M-6 -20 L6 -20 L9 0 L-9 0 Z'} fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d={up ? 'M-8 -15 H8' : 'M-8 -5 H8'} stroke="#fff" strokeWidth="2" opacity="0.7" />
    </g>
  );
}

export function Balloon({ x, y, color = BLUE, size = 1 }: { x: number; y: number; color?: string; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0 17 L-4 23 L4 23 Z" fill={color} stroke={INK} strokeWidth="1.5" />
      <ellipse rx="14" ry="17" fill={color} stroke={INK} strokeWidth="2" />
      <ellipse cx="-5" cy="-7" rx="3" ry="5" fill="#fff" opacity="0.6" />
    </g>
  );
}

/** Estallido, visible un ratito alrededor de `at`. */
export function Pop({ x, y, t, at }: { x: number; y: number; t: number; at: number }) {
  if (t < at || t > at + 0.35) return null;
  const s = mix(0.6, 1.3, during(t, at, at + 0.15));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -24 L6 -9 L22 -14 L11 0 L22 14 L6 9 L0 24 L-6 9 L-22 14 L-11 0 L-22 -14 L-6 -9 Z" fill={GOLD} stroke={INK} strokeWidth="2" />
      <Label x={0} y={4} size={9}>
        ¡PUM!
      </Label>
    </g>
  );
}

export function Hoop({ x, y = FLOOR, color = RED }: { x: number; y?: number; color?: string }) {
  return <ellipse cx={x} cy={y - 3} rx="32" ry="11" fill="none" stroke={color} strokeWidth="5" />;
}

/** Mesa con la tapa a la altura `top`. */
export function Table({ x, width, top = 128 }: { x: number; width: number; top?: number }) {
  return (
    <g stroke={INK} strokeWidth="2">
      <rect x={x + 7} y={top} width="7" height={FLOOR - top} fill="#8a5a2b" />
      <rect x={x + width - 14} y={top} width="7" height={FLOOR - top} fill="#8a5a2b" />
      <rect x={x} y={top} width={width} height="9" rx="3" fill="#b97f45" />
    </g>
  );
}

export function Label({ x, y, size = 14, color = INK, children }: { x: number; y: number; size?: number; color?: string; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fill={color} textAnchor="middle" fontWeight="800" fontFamily="var(--font-display)">
      {children}
    </text>
  );
}

/** Dibujito listo (emoji) como objeto del escenario; `x`, `y` es su centro. */
export function Prop({ x, y, size = 26, tilt = 0, children }: { x: number; y: number; size?: number; tilt?: number; children: string }) {
  return (
    <text transform={`translate(${x} ${y}) rotate(${tilt})`} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {children}
    </text>
  );
}

/** Globo de diálogo; la punta sale hacia (x, y). */
export function Say({ x, y, width = 70, size = 13, children }: { x: number; y: number; width?: number; size?: number; children: string }) {
  const left = Math.max(4, Math.min(316 - width, x - width / 2));
  return (
    <g>
      <path d={`M${x - 6} ${y - 11} L${x} ${y} L${x + 6} ${y - 11} Z`} fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x={left} y={y - 36} width={width} height="26" rx="9" fill="#fff" stroke={INK} strokeWidth="2" />
      <path d={`M${x - 4} ${y - 11} H${x + 4}`} stroke="#fff" strokeWidth="4" />
      <Label x={left + width / 2} y={y - 18} size={size}>
        {children}
      </Label>
    </g>
  );
}

/** Teléfono con lo que se ve en su pantalla (centrada en 0,0; 44 × 70). */
export function Phone({ x, y, scale = 1, screen = '#223a63', children }: { x: number; y: number; scale?: number; screen?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-26" y="-42" width="52" height="84" rx="8" fill={INK} />
      <rect x="-22" y="-35" width="44" height="70" rx="3" fill={screen} />
      {children}
    </g>
  );
}

/** Reloj cuya aguja da una vuelta por escena. */
export function Clock({ x, y, t, children }: { x: number; y: number; t: number; children?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-4" y="-25" width="8" height="7" fill={INK} />
      <circle r="18" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M0 0 V-13" stroke={RED} strokeWidth="3" strokeLinecap="round" transform={`rotate(${t * 360})`} />
      <circle r="2.5" fill={INK} />
      {children && (
        <Label x={0} y={34} size={12}>
          {children}
        </Label>
      )}
    </g>
  );
}

/** Final de muchos juegos: quien gana salta con su trofeo y los demás aplauden. */
export function Victory({ t, color = RED, children }: { t: number; color?: string; children?: ReactNode }) {
  const jump = hop((t * 4) % 1, 16);
  const clap = 6 + Math.abs(wave(t, 5)) * 8;
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <rect key={i} x={20 + i * 31} y={((t * 1.6 + i * 0.37) % 1) * 190} width="6" height="9" fill={[RED, GREEN, GOLD, BLUE][i % 4]} transform={`rotate(${t * 500 + i * 40} ${23 + i * 31} ${((t * 1.6 + i * 0.37) % 1) * 190 + 4})`} />
      ))}
      <Person x={70} color={BLUE} left={[-clap, 14]} right={[clap, 14]} look={1} />
      <Person x={250} color={GREEN} skin="#c98d5e" left={[-clap, 14]} right={[clap, 14]} look={-1} />
      <Person x={160} y={FLOOR + jump} color={color} left={[-20, -26]} right={[20, -26]} mouth="open" />
      <Prop x={160} y={52 + jump} size={34}>
        🏆
      </Prop>
      {children}
    </>
  );
}

/** Sala con guirnalda: el fondo de todas las escenas. */
export function Room({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 200" className="block w-full" aria-hidden>
      <rect width="320" height="200" fill="#dff3ff" />
      <rect y="150" width="320" height="50" fill="#f0d9b5" />
      <path d="M0 150 H320" stroke="#c9a877" strokeWidth="2" />
      <path d="M0 8 Q40 24 80 8 T160 8 T240 8 T320 8" fill="none" stroke={GREEN} strokeWidth="3" />
      {[20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 4 : 17} r="4" fill={[RED, GOLD, BLUE][i % 3]} />
      ))}
      {children}
    </svg>
  );
}
