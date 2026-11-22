import { describe, expect, it } from 'vitest';
import { LineSplitter, fromBase64, parseGuestLine, replyLine, setupLine, toBase64 } from '../src/lib/protocol';

describe('base64', () => {
  it('round-trips accents and emoji', () => {
    for (const s of ['', 'abc', 'Canción, ñandú, ¿qué?', 'dojo 🥋 ✓']) expect(fromBase64(toBase64(s))).toBe(s);
  });
  it('builds newline-terminated lines', () => {
    expect(setupLine('ls')).toBe(`SETUP ${toBase64('ls')}\n`);
    expect(replyLine('hola')).toBe(`REPLY ${toBase64('hola')}\n`);
  });
});

describe('parseGuestLine', () => {
  it('parses bare kinds', () => {
    for (const kind of ['BOOTED', 'READY', 'PONG'] as const) expect(parseGuestLine(kind)).toEqual({ kind });
    expect(parseGuestLine('ÿBOOTED')).toEqual({ kind: 'BOOTED' }); // stray UART byte seen in real boots
  });
  it('parses HINT with empty arg and FLAG with arg', () => {
    expect(parseGuestLine('HINT')).toEqual({ kind: 'HINT', arg: '' });
    expect(parseGuestLine(`FLAG ${toBase64('DOJO{x}')}`)).toEqual({ kind: 'FLAG', arg: 'DOJO{x}' });
  });
  it('accepts CRLF endings', () => {
    expect(parseGuestLine('READY\r')).toEqual({ kind: 'READY' });
    expect(parseGuestLine(`FLAG ${toBase64('é')}\r`)).toEqual({ kind: 'FLAG', arg: 'é' });
  });
  it('returns null for garbage and invalid base64', () => {
    expect(parseGuestLine('hello world')).toBeNull();
    expect(parseGuestLine('')).toBeNull();
    expect(parseGuestLine('FLAG !!!notbase64')).toBeNull();
  });
});

describe('LineSplitter', () => {
  it('keeps partial lines across pushes', () => {
    const s = new LineSplitter();
    expect(s.push('REA')).toEqual([]);
    expect(s.push('DY\nPON')).toEqual(['READY']);
    expect(s.push('G\nA\n')).toEqual(['PONG', 'A']);
  });
});
