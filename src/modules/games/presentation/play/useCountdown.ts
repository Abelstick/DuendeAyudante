import { useEffect, useRef, useState } from 'react';
import { playSound } from '@/shared/lib/sound';

/**
 * Cuenta regresiva en segundos. Se calcula contra la hora de término, no contando
 * tics: si el teléfono se bloquea o la pestaña se duerme, el tiempo sigue siendo justo.
 */
export function useCountdown(onEnd: () => void) {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });

  useEffect(() => {
    if (deadline === null) return;
    let last = Infinity;
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (seconds === last) return;
      last = seconds;
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(id);
        setDeadline(null);
        end.current();
      } else if (seconds <= 5) playSound('tick');
    }, 100);
    return () => clearInterval(id);
  }, [deadline]);

  return {
    left,
    start: (seconds: number) => {
      setLeft(seconds);
      setDeadline(Date.now() + seconds * 1000);
    },
    stop: () => setDeadline(null),
  };
}
