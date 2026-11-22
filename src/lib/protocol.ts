// Line protocol with dojod on the guest's second serial port (see image/br2-external/overlay/usr/sbin/dojod).

export type GuestMessage =
  | { kind: 'BOOTED' | 'READY' | 'PONG' }
  | { kind: 'HINT' | 'FLAG' | 'EXPLAIN'; arg: string };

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
export const replyLine = (text: string) => `REPLY ${toBase64(text)}\n`;

/** Parses one line from the guest. Unknown or malformed lines return null (never throw on guest input). */
export function parseGuestLine(line: string): GuestMessage | null {
  // The UART can emit a stray byte (0xFF) when the guest opens the port: drop anything before the command word.
  const clean = line.replace(/\r$/, '').replace(/^[^A-Z]+/, '');
  const [kind, b64 = ''] = clean.split(' ', 2);
  if (kind === 'BOOTED' || kind === 'READY' || kind === 'PONG') return { kind };
  if (kind === 'HINT' || kind === 'FLAG' || kind === 'EXPLAIN') {
    try {
      return { kind, arg: b64 ? fromBase64(b64) : '' };
    } catch {
      return null;
    }
  }
  return null;
}

/** Splits a byte stream into lines; keeps the unfinished tail between calls. */
export class LineSplitter {
  private buf = '';
  push(chunk: string): string[] {
    this.buf += chunk;
    const parts = this.buf.split('\n');
    this.buf = parts.pop() ?? '';
    return parts;
  }
}
