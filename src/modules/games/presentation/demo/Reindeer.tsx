/** Dónde va la nariz, en las medidas del dibujo (200 × 170). */
export const NOSE = { x: 100, y: 138 };

export function Reindeer({ nose }: { nose: boolean }) {
  return (
    <g>
      <g fill="none" stroke="#8a5a2b" strokeWidth="8" strokeLinecap="round">
        <path d="M72 52 C60 36 58 22 60 8 M64 34 L42 24 M61 20 L48 6" />
        <path d="M128 52 C140 36 142 22 140 8 M136 34 L158 24 M139 20 L152 6" />
      </g>
      <ellipse cx="42" cy="72" rx="20" ry="10" fill="#a8703a" transform="rotate(18 42 72)" />
      <ellipse cx="158" cy="72" rx="20" ry="10" fill="#a8703a" transform="rotate(-18 158 72)" />
      <ellipse cx="100" cy="100" rx="50" ry="60" fill="#b97f45" />
      <ellipse cx="100" cy="142" rx="34" ry="26" fill="#e6c49a" />
      <circle cx="80" cy="88" r="9" fill="#fff" />
      <circle cx="120" cy="88" r="9" fill="#fff" />
      <circle cx="82" cy="90" r="5" fill="#0f1e38" />
      <circle cx="118" cy="90" r="5" fill="#0f1e38" />
      <path d="M86 156 Q100 166 114 156" fill="none" stroke="#0f1e38" strokeWidth="3" strokeLinecap="round" />
      {nose && <circle cx={NOSE.x} cy={NOSE.y} r="10" fill="#de4343" />}
    </g>
  );
}
