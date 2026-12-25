import { useEffect } from 'react';

/** Mantiene la pantalla encendida mientras la página está abierta (si el navegador lo permite). */
export function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } };
        const l = await nav.wakeLock?.request('screen');
        if (cancelled) await l?.release();
        else lock = l ?? null;
      } catch {
        // sin permiso o no disponible: la pantalla se apagará según la configuración del equipo
      }
    };
    void request();
    const onVisible = () => {
      if (document.visibilityState === 'visible') void request();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, []);
}
