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
  it('a pipe explains each command and what | does', () => {
    const en = explain('sort chants.txt | uniq -c | sort -n', 'en');
    expect(en).toContain('sort: puts the lines in order');
    expect(en).toContain('|: sends what the left command prints into the right one');
    expect(en).toContain('uniq: ');
    expect(en).toContain('-c: puts in front of each line how many times it repeats');
    expect(en).toContain('-n: sorts by number');
    expect(explain('sort f | uniq -c', 'es')).toContain('|: pasa lo que escribe el comando de la izquierda al de la derecha');
  });
  it('zcat, gunzip and gzip are known', () => {
    expect(explain('zcat scroll.gz', 'en')).toContain('zcat: prints a .gz file');
    expect(explain('gunzip scroll.gz', 'es')).toContain('gunzip: descomprime');
    expect(explain('gzip f', 'en')).toContain('gzip: compresses');
  });
  it('-- and ./-name are explained, not taken as options', () => {
    expect(explain('cat -- -scroll.txt', 'en')).toContain('--: end of options');
    expect(explain('cat -- -scroll.txt', 'en')).toContain('-scroll.txt: what the command works on');
    expect(explain('cat ./-scroll.txt', 'es')).toContain('./-scroll.txt: sobre qué trabaja');
  });
  it('cut, tr and < are known', () => {
    const en = explain('cut -d, -f3 ledger.csv', 'en');
    expect(en).toContain('cut: keeps only some fields');
    expect(en).toContain('-d,: the character that separates the fields');
    expect(en).toContain('-f3: which fields to keep');
    expect(explain("tr 'A-Z' 'N-ZA-M' < scroll.txt", 'es')).toContain('tr: cambia cada carácter');
    expect(explain("tr 'A-Z' 'N-ZA-M' < scroll.txt", 'en')).toContain('<: feeds the file on its right to the command');
  });
  it('names inherited from Object are unknown commands, not a crash', () => {
    expect(explain('constructor', 'en')).toBe('Kage does not know "constructor" yet.');
    expect(explain('toString x', 'es')).toContain('todavía no conoce');
  });
  it('control characters typed by the student are not echoed back', () => {
    const out = explain('ls \x1b]0;pwned\x07 \x1b[31mred', 'en');
    expect(out).not.toMatch(/[\x00-\x08\x0b-\x1f\x7f]/);
    expect(out).toContain('ls: lists the files');
  });
  it('a | inside quotes or $( ) is not a pipe', () => {
    expect(explain('grep -E "a|b" f', 'en')).not.toContain('|: sends');
    const sub = explain('flag DOJO{$(sort f | uniq -c)}', 'en');
    expect(sub).not.toContain('|: sends');
    expect(sub).toContain('flag: submits a flag');
  });
  it('head and tail explain -n and -NUMBER', () => {
    expect(explain('tail -1 f', 'en')).toContain('-1: only the last 1 lines');
    expect(explain('head -n 5 f', 'es')).toContain('-n: cuántas líneas');
    expect(explain('head -3 f', 'es')).toContain('-3: solo las primeras 3 líneas');
  });
  it('< glued to the file, > and >> are redirections, not files to work on', () => {
    expect(explain('tr a b <scroll.txt', 'en')).toContain('<scroll.txt: feeds the file scroll.txt to the command');
    expect(explain('ls > out.txt', 'en')).toContain('>: writes what the command prints into the file on its right, replacing it');
    expect(explain('ls >> out.txt', 'es')).toContain('>>: añade lo que escribe el comando al final del archivo de su derecha');
  });
  it('ps, kill and & for the process challenges', () => {
    expect(explain('ps', 'en')).toContain('ps: lists the running processes');
    const k = explain('kill -9 123', 'es');
    expect(k).toContain('kill: ');
    expect(k).toContain('-9: ');
    expect(explain('sleep 60 &', 'en')).toContain('&: runs the command in the background');
  });
  it('netstat and telnet for the port challenges', () => {
    const en = explain('netstat -ltn', 'en');
    expect(en).toContain('netstat: ');
    expect(en).toContain('-l: only the ports that are listening');
    expect(explain('fuser 8080/tcp', 'en')).toContain('fuser: prints the PIDs');
    expect(explain('telnet 127.0.0.1 8080', 'es')).toContain('telnet: se conecta');
  });
  it('kill signals by number or name, ps -o and sh', () => {
    expect(explain('kill -TERM 12', 'en')).toContain('-TERM: SIGTERM');
    expect(explain('kill -15 12', 'es')).toContain('-15: SIGTERM');
    expect(explain('kill -KILL 12', 'en')).toContain('-KILL: SIGKILL');
    expect(explain('ps -o pid,args', 'en')).toContain('-o: which columns to show');
    expect(explain('sh jobs/sweep.sh', 'es')).toContain('sh: ejecuta los comandos');
  });
  it('awk, grep -c and netstat -a for the log and network challenges', () => {
    const en = explain("grep FAILED auth.log | awk '{print $NF}'", 'en');
    expect(en).toContain('awk: runs a small program');
    expect(en).toContain("'{print $NF}': what the command works on");
    expect(explain('grep -c FAILED auth.log', 'es')).toContain('-c: solo cuántas líneas coinciden');
    expect(explain('netstat -tan', 'en')).toContain('-a: everything');
  });
  it('base64 -d is explained as decoding, in both languages', () => {
    expect(explain('echo x | base64 -d', 'en')).toContain('-d: the way back');
    expect(explain('base64 -d', 'es')).toContain('el camino de vuelta');
  });
});
