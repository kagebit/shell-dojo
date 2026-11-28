// Line protocol with dojod on the guest's second serial port (see image/br2-external/overlay/usr/sbin/dojod).

export type GuestMessage =
  | { kind: 'BOOTED' | 'READY' | 'PONG' }
  | { kind: 'HINT' | 'FLAG' | 'EXPLAIN'; id: string; arg: string };

export function toBase64(text: string): string {
  let bin = '';
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function fromBase64(b64: string): string {
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export const setupLine = (script: string) => `SETUP ${toBase64(script)}\n`;
/**
 * dojod runs SETUP as root; the challenge part runs as the student instead, so a symlink the student
 * planted under ~/tatami can only reach what dojo could already touch. Base64 keeps quotes and $ inert.
 * 3<&- closes dojod's read end of the control port, so the long-lived processes a setup starts never hold it.
 */
export const asStudent = (script: string) => `su -s /bin/sh dojo -c "$(printf %s '${toBase64(script)}' | base64 -d)" 3<&-`;
/** The id echoes the request so dojo-cmd can skip late answers to an earlier command. */
export const replyLine = (id: string, text: string) => (id ? `REPLY ${id} ${toBase64(text)}\n` : `REPLY ${toBase64(text)}\n`);

/** Parses one line from the guest. Unknown or malformed lines return null (never throw on guest input). */
export function parseGuestLine(line: string): GuestMessage | null {
  // The UART can emit a stray byte (0xFF) when the guest opens the port: drop anything before the command word.
  const clean = line.replace(/\r$/, '').replace(/^[^A-Z]+/, '');
  const parts = clean.split(' ');
  const kind = parts[0];
  if (kind === 'BOOTED' || kind === 'READY' || kind === 'PONG') return { kind };
  if (kind === 'HINT' || kind === 'FLAG' || kind === 'EXPLAIN') {
    // "KIND <id> <b64>"; shortcut: the id-less "KIND <b64>" of images built before 2026-11-22 is still accepted, drop it once no such image is served.
    const withId = parts.length >= 3 && /^\d+$/.test(parts[1]);
    const id = withId ? parts[1] : '';
    const b64 = (withId ? parts[2] : parts[1]) ?? '';
    try {
      return { kind, id, arg: b64 ? fromBase64(b64) : '' };
    } catch {
      return null;
    }
  }
  return null;
}

const MAX_LINE = 64 * 1024;

/** Splits a byte stream into lines; keeps the unfinished tail between calls (capped, so a guest cannot fill the tab's memory). */
export class LineSplitter {
  private buf = '';
  push(chunk: string): string[] {
    this.buf += chunk;
    const parts = this.buf.split('\n');
    this.buf = parts.pop() ?? '';
    if (this.buf.length > MAX_LINE) this.buf = '';
    return parts;
  }
}
