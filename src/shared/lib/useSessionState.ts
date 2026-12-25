import { useCallback, useState } from 'react';

const PREFIX = 'duende:';

type Where = 'session' | 'local';

// Se pide dentro de cada try: en modo privado, leer la propiedad ya puede fallar
const storage = (where: Where) => (where === 'local' ? localStorage : sessionStorage);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function read<T>(where: Where, key: string, initial: T): T {
  try {
    const raw = storage(where).getItem(PREFIX + key);
    if (raw === null) return initial;
    const stored: unknown = JSON.parse(raw);
    // Objetos: se completa con los valores iniciales por si la forma cambió entre versiones
    if (isPlainObject(initial)) return isPlainObject(stored) ? ({ ...initial, ...stored } as T) : initial;
    return typeof stored === typeof initial ? (stored as T) : initial;
  } catch {
    return initial; // sin almacenamiento (modo privado) o dato dañado
  }
}

function write<T>(where: Where, key: string, value: T) {
  try {
    storage(where).setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // sin almacenamiento: la preferencia vive solo en memoria
  }
}

/**
 * Como useState, pero el valor se conserva mientras dure la sesión del navegador
 * (al cambiar de pantalla o recargar). Sirve para filtros, orden y vista de las listas.
 */
export function useSessionState<T>(key: string, initial: T) {
  return useStoredState('session', key, initial);
}

/** Igual, pero queda guardado en este teléfono aunque se cierre el navegador (p. ej. el marcador de los juegos). */
export function useLocalState<T>(key: string, initial: T) {
  return useStoredState('local', key, initial);
}

function useStoredState<T>(where: Where, key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState(() => ({ key, value: read(where, key, initial) }));

  // Si cambia la clave (p. ej. otro evento), se vuelve a leer lo guardado para esa clave
  let current = state;
  if (state.key !== key) {
    current = { key, value: read(where, key, initial) };
    setState(current);
  }

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setState((prev) => {
        const base = prev.key === key ? prev.value : read(where, key, initial);
        const value = typeof next === 'function' ? (next as (p: T) => T)(base) : next;
        write(where, key, value);
        return { key, value };
      });
    },
    // `initial` solo se usa como respaldo; no debe recrear el setter en cada render
    [where, key],
  );

  return [current.value, set];
}
