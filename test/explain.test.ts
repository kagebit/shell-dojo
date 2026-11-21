import { describe, expect, it } from 'vitest';
import { explain } from '../src/lib/explain';

describe('explain', () => {
  it('ls -la explains -l and -a in EN and ES', () => {
    const en = explain('ls -la', 'en');
    expect(en).toContain('-l: long format');
    expect(en).toContain('-a: also shows hidden');
    const es = explain('ls -la', 'es');
    expect(es).toContain('-l: formato largo');
    expect(es).toContain('-a: muestra también los archivos ocultos');
  });
  it('chmod u+r f explains the mode', () => {
    expect(explain('chmod u+r f', 'en')).toContain('u+r: gives the owner the right to read');
    expect(explain('chmod u+r f', 'es')).toContain('da al dueño el permiso de leer');
  });
  it('chmod 755 f explains numeric mode', () => {
    expect(explain('chmod 755 f', 'en')).toContain('755: number mode');
  });
  it('unknown command answers honestly', () => {
    expect(explain('frobnicate -x', 'en')).toBe('Kage does not know "frobnicate" yet.');
    expect(explain('frobnicate', 'es')).toContain('todavía no conoce');
  });
  it('empty input gives usage', () => {
    expect(explain('   ', 'en')).toContain('Type explain');
    expect(explain('', 'es')).toContain('Escribe explica');
  });
  it('pista/explica aliases work', () => {
    expect(explain('pista', 'es')).toContain('pide a Kage la siguiente pista');
    expect(explain('explica', 'es')).toContain('explica un comando');
  });
});
