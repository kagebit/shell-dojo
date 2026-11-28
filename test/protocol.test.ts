import { describe, expect, it } from 'vitest';
import { LineSplitter, asStudent, fromBase64, parseGuestLine, replyLine, setupLine, toBase64 } from '../src/lib/protocol';

describe('base64', () => {
  it('round-trips accents and emoji', () => {
    for (const s of ['', 'abc', 'Canción, ñandú, ¿qué?', 'dojo 🥋 ✓']) expect(fromBase64(toBase64(s))).toBe(s);
  });
  it('builds newline-terminated lines', () => {
    expect(setupLine('ls')).toBe(`SETUP ${toBase64('ls')}\n`);
    expect(replyLine('', 'hola')).toBe(`REPLY ${toBase64('hola')}\n`);
    expect(replyLine('42', 'hola')).toBe(`REPLY 42 ${toBase64('hola')}\n`);
  });
});

describe('parseGuestLine', () => {
  it('parses bare kinds', () => {
    for (const kind of ['BOOTED', 'READY', 'PONG'] as const) expect(parseGuestLine(kind)).toEqual({ kind });
    expect(parseGuestLine('ÿBOOTED')).toEqual({ kind: 'BOOTED' }); // stray UART byte seen in real boots
  });
  it('parses HINT with empty arg and FLAG with arg', () => {
    expect(parseGuestLine('HINT')).toEqual({ kind: 'HINT', id: '', arg: '' });
    expect(parseGuestLine(`FLAG ${toBase64('DOJO{x}')}`)).toEqual({ kind: 'FLAG', id: '', arg: 'DOJO{x}' });
    expect(parseGuestLine(`FLAG 123 ${toBase64('DOJO{x}')}`)).toEqual({ kind: 'FLAG', id: '123', arg: 'DOJO{x}' });
    expect(parseGuestLine('HINT 77 ')).toEqual({ kind: 'HINT', id: '77', arg: '' });
  });
  it('accepts CRLF endings', () => {
    expect(parseGuestLine('READY\r')).toEqual({ kind: 'READY' });
    expect(parseGuestLine(`FLAG ${toBase64('é')}\r`)).toEqual({ kind: 'FLAG', id: '', arg: 'é' });
  });
  it('returns null for garbage and invalid base64', () => {
    expect(parseGuestLine('hello world')).toBeNull();
    expect(parseGuestLine('')).toBeNull();
    expect(parseGuestLine('FLAG !!!notbase64')).toBeNull();
  });
  it('drops an unfinished line that grows past 64 KB', () => {
    const s = new LineSplitter();
    expect(s.push('x'.repeat(70 * 1024))).toEqual([]);
    expect(s.push('READY\n')).toEqual(['READY']);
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

describe('asStudent', () => {
  it('runs the setup as dojo, carried in base64 so no quote or $ can break out', () => {
    const script = `d=/home/dojo/tatami/01\nprintf 'it'"'"'s $HOME' > "$d/x"; echo "$(id)"`;
    const line = asStudent(script);
    expect(line.startsWith('su -s /bin/sh dojo -c "$(printf %s ')).toBe(true);
    // 3<&-: the student's processes must not inherit dojod's read end of the control port (/dev/ttyS1)
    expect(line.endsWith(`' | base64 -d)" 3<&-`)).toBe(true);
    const b64 = /printf %s '([A-Za-z0-9+/=]*)'/.exec(line)![1];
    expect(fromBase64(b64)).toBe(script);
    expect(line).not.toContain('\n');
  });
});
