import { describe, expect, it } from 'vitest';
import { pickVoice, type VoiceInfo } from './speak';

const v = (name: string, lang: string, localService = true): VoiceInfo => ({ name, lang, localService });

describe('elegir la voz que narra', () => {
  it('prefiere la voz natural antes que la robótica del sistema', () => {
    const sabina = v('Microsoft Sabina - Spanish (Mexico)', 'es-MX');
    const google = v('Google español', 'es-ES', false);
    const camila = v('Microsoft Camila Online (Natural) - Spanish (Peru)', 'es-PE', false);
    expect(pickVoice([sabina, google])).toBe(google);
    expect(pickVoice([sabina, google, camila])).toBe(camila);
  });

  it('a igual calidad elige el acento más cercano', () => {
    const spain = v('Mónica', 'es-ES');
    const mexico = v('Paulina', 'es_MX');
    expect(pickVoice([spain, mexico])).toBe(mexico);
  });

  it('sin internet usa una voz guardada en el teléfono', () => {
    const local = v('Microsoft Sabina', 'es-MX');
    expect(pickVoice([v('Google español', 'es-ES', false), local], true)).toBe(local);
  });

  it('nunca elige una voz de otro idioma', () => {
    expect(pickVoice([v('Google US English', 'en-US', false), v('Estonian', 'est')])).toBeUndefined();
  });
});
