import type { Lang, Text } from './challenges';

interface CommandHelp {
  what: Text;
  options?: Record<string, Text>;
  valued?: string[]; // options that take a value glued to them (cut -d, -f3)
}

const SIGKILL: Text = { en: 'SIGKILL: ends the process at once, without letting it clean up', es: 'SIGKILL: corta el proceso en seco, sin dejarle recoger' };
const SIGTERM: Text = { en: 'SIGTERM: asks the process to stop and lets it clean up (the default)', es: 'SIGTERM: pide al proceso que pare y le deja recoger (lo normal)' };
const HOW_MANY: Text ={ en: 'how many lines (the number after it)', es: 'cuántas líneas (el número que va detrás)' };

// Only the commands the challenges use, plus the dojo's own.
const COMMANDS: Record<string, CommandHelp> = {
  ls: {
    what: { en: 'lists the files in a folder', es: 'lista los archivos de una carpeta' },
    options: {
      '-a': { en: 'also shows hidden files (names that start with a dot)', es: 'muestra también los archivos ocultos (los que empiezan por un punto)' },
      '-l': { en: 'long format: permissions, owner, size and date', es: 'formato largo: permisos, dueño, tamaño y fecha' },
      '-R': { en: 'goes into every subfolder too', es: 'entra también en todas las subcarpetas' },
      '-h': { en: 'sizes in K, M, G instead of bytes', es: 'tamaños en K, M, G en vez de bytes' },
    },
  },
  cd: { what: { en: 'changes the folder you are in (cd alone takes you home)', es: 'cambia la carpeta en la que estás (cd a secas te lleva a tu casa)' } },
  pwd: { what: { en: 'prints the folder you are in', es: 'muestra la carpeta en la que estás' } },
  cat: { what: { en: 'prints the contents of a file', es: 'muestra el contenido de un archivo' } },
  find: {
    what: { en: 'searches for files in a folder and all the folders below it', es: 'busca archivos en una carpeta y en todas las que cuelgan de ella' },
    options: {
      '-name': { en: 'only names that match the pattern (* means anything)', es: 'solo nombres que encajan con el patrón (* significa cualquier cosa)' },
      '-type': { en: 'f for files, d for folders', es: 'f para archivos, d para carpetas' },
    },
  },
  grep: {
    what: { en: 'prints the lines of a file that contain a text', es: 'muestra las líneas de un archivo que contienen un texto' },
    options: {
      '-i': { en: 'ignores upper and lower case', es: 'no distingue mayúsculas de minúsculas' },
      '-n': { en: 'shows the line number', es: 'muestra el número de línea' },
      '-r': { en: 'searches every file in the folders below', es: 'busca en todos los archivos de las carpetas de debajo' },
      '-v': { en: 'the opposite: lines that do NOT contain it', es: 'lo contrario: las líneas que NO lo contienen' },
      '-c': { en: 'only how many lines match', es: 'solo cuántas líneas coinciden' },
      '-o': { en: 'only the part that matches', es: 'solo la parte que coincide' },
    },
  },
  awk: { what: { en: "runs a small program on every line, split into words: {print $1} is the first, {print $NF} the last", es: 'ejecuta un pequeño programa en cada línea, partida en palabras: {print $1} es la primera, {print $NF} la última' } },
  wc: {
    what: { en: 'counts lines, words and bytes', es: 'cuenta líneas, palabras y bytes' },
    options: { '-l': { en: 'only the number of lines', es: 'solo el número de líneas' } },
  },
  head: { what: { en: 'prints the first lines of a file', es: 'muestra las primeras líneas de un archivo' }, options: { '-n': HOW_MANY } },
  tail: { what: { en: 'prints the last lines of a file', es: 'muestra las últimas líneas de un archivo' }, options: { '-n': HOW_MANY } },
  less: { what: { en: 'opens a file page by page (q to quit)', es: 'abre un archivo página a página (q para salir)' } },
  sort: {
    what: { en: 'puts the lines in order', es: 'ordena las líneas' },
    options: {
      '-n': { en: 'sorts by number, not letter by letter', es: 'ordena por número, no letra a letra' },
      '-r': { en: 'reverse order', es: 'en orden inverso' },
    },
  },
  uniq: {
    what: { en: 'merges repeated lines that are next to each other (sort first)', es: 'junta las líneas repetidas que están seguidas (ordena antes)' },
    options: { '-c': { en: 'puts in front of each line how many times it repeats', es: 'pone delante de cada línea cuántas veces se repite' } },
  },
  zcat: { what: { en: 'prints a .gz file without unpacking it', es: 'muestra un archivo .gz sin descomprimirlo' } },
  gunzip: { what: { en: 'unpacks a .gz file into a normal file', es: 'descomprime un archivo .gz en un archivo normal' } },
  gzip: { what: { en: 'compresses a file into a .gz', es: 'comprime un archivo en un .gz' } },
  cut: {
    what: { en: 'keeps only some fields (columns) of each line', es: 'se queda solo con algunos campos (columnas) de cada línea' },
    options: {
      '-d': { en: 'the character that separates the fields', es: 'el carácter que separa los campos' },
      '-f': { en: 'which fields to keep, counting from 1', es: 'qué campos conservar, contando desde 1' },
    },
    valued: ['-d', '-f'],
  },
  tr: { what: { en: 'swaps characters one by one: each one in the first set becomes the one in the same place of the second', es: 'cambia cada carácter del primer grupo por el que ocupa su mismo lugar en el segundo' } },
  ps: {
    what: { en: 'lists the running processes: PID, user, time and command line', es: 'lista los procesos en marcha: PID, usuario, tiempo y línea de comandos' },
    options: { '-o': { en: 'which columns to show, for example -o pid,args', es: 'qué columnas mostrar, por ejemplo -o pid,args' } },
  },
  kill: {
    what: { en: 'sends a signal to a process by its PID; by default SIGTERM, a polite request to stop', es: 'envía una señal a un proceso por su PID; por defecto SIGTERM, una petición educada de parar' },
    options: { '-9': SIGKILL, '-KILL': SIGKILL, '-15': SIGTERM, '-TERM': SIGTERM },
  },
  sh: { what: { en: 'runs the commands written in a file (a shell script)', es: 'ejecuta los comandos escritos en un archivo (un script de shell)' } },
  sleep: { what: { en: 'waits the given number of seconds', es: 'espera los segundos que le digas' } },
  netstat: {
    what: { en: 'shows network connections and the ports programs listen on', es: 'muestra las conexiones de red y los puertos en los que escuchan los programas' },
    options: {
      '-l': { en: 'only the ports that are listening (waiting for connections)', es: 'solo los puertos que escuchan (esperan conexiones)' },
      '-a': { en: 'everything: listening ports and connections', es: 'todo: puertos que escuchan y conexiones' },
      '-t': { en: 'only TCP', es: 'solo TCP' },
      '-n': { en: 'numbers instead of names (127.0.0.1:8080, not localhost:http-alt)', es: 'números en vez de nombres (127.0.0.1:8080, no localhost:http-alt)' },
    },
  },
  fuser: { what: { en: 'prints the PIDs of the processes using a file or a port (8080/tcp)', es: 'muestra los PID de los procesos que usan un archivo o un puerto (8080/tcp)' } },
  base64: {
    what: { en: 'writes data as plain letters and digits (it is not encryption)', es: 'escribe datos como letras y números corrientes (no es cifrar)' },
    options: { '-d': { en: 'the way back: decodes base64 into the original', es: 'el camino de vuelta: descodifica base64 y saca el original' } },
  },
  telnet: { what: { en: 'connects to a host and port and shows what it answers', es: 'se conecta a una máquina y un puerto y muestra lo que responde' } },
  chmod: {
    what: { en: 'changes the permissions of a file', es: 'cambia los permisos de un archivo' },
  },
  clear: { what: { en: 'clears the screen', es: 'limpia la pantalla' } },
  flag: { what: { en: 'submits a flag to the dojo', es: 'envía una flag al dojo' } },
  hint: { what: { en: 'asks Kage for the next hint', es: 'pide a Kage la siguiente pista' } },
  explain: { what: { en: 'explains a command piece by piece', es: 'explica un comando pieza a pieza' } },
};
COMMANDS.pista = COMMANDS.hint;
COMMANDS.explica = COMMANDS.explain;

const CHMOD_WHO: Record<string, Text> = {
  u: { en: 'the owner', es: 'el dueño' },
  g: { en: 'the group', es: 'el grupo' },
  o: { en: 'everyone else', es: 'el resto' },
  a: { en: 'everybody', es: 'todos' },
};
const CHMOD_WHAT: Record<string, Text> = {
  r: { en: 'read', es: 'leer' },
  w: { en: 'write', es: 'escribir' },
  x: { en: 'run (or enter, for a folder)', es: 'ejecutar (o entrar, si es carpeta)' },
};

function chmodMode(mode: string, lang: Lang): string | null {
  const m = /^([ugoa]*)([-+=])([rwx]+)$/.exec(mode);
  if (m) {
    const who = (m[1] || 'a').split('').map((c) => CHMOD_WHO[c][lang]).join(', ');
    const what = m[3].split('').map((c) => CHMOD_WHAT[c][lang]).join(', ');
    const verb = { '+': { en: 'gives', es: 'da a' }, '-': { en: 'takes away from', es: 'quita a' }, '=': { en: 'sets for', es: 'deja para' } }[m[2] as '+' | '-' | '=']!;
    return lang === 'en' ? `${verb.en} ${who} the right to ${what}` : `${verb.es} ${who} el permiso de ${what}`.replace(/\ba el\b/g, 'al');
  }
  if (/^[0-7]{3}$/.test(mode)) {
    return lang === 'en'
      ? 'number mode: one digit for owner, group and others (4 read + 2 write + 1 run)'
      : 'modo numérico: un dígito para dueño, grupo y resto (4 leer + 2 escribir + 1 ejecutar)';
  }
  return null;
}

const PIPE: Text = {
  en: '|: sends what the left command prints into the right one',
  es: '|: pasa lo que escribe el comando de la izquierda al de la derecha',
};
const END_OF_OPTIONS: Text = {
  en: 'end of options: what follows is a name, even if it starts with -',
  es: 'fin de las opciones: lo que sigue es un nombre aunque empiece por -',
};
const REDIRECT: Record<string, Text> = {
  '<': { en: 'feeds the file on its right to the command', es: 'le pasa al comando el archivo de su derecha' },
  '>': { en: 'writes what the command prints into the file on its right, replacing it', es: 'escribe lo que muestra el comando en el archivo de su derecha, reemplazándolo' },
  '>>': { en: 'adds what the command prints to the end of the file on its right', es: 'añade lo que escribe el comando al final del archivo de su derecha' },
  '&': { en: 'runs the command in the background and gives you the prompt back', es: 'ejecuta el comando en segundo plano y te devuelve el prompt' },
};

/** Splits at | outside quotes and $( ): grep -E "a|b" and flag $(a | b) stay one command. */
function splitPipes(line: string): string[] {
  const parts = [''];
  let quote = '';
  let depth = 0;
  for (const ch of line) {
    if (quote) { if (ch === quote) quote = ''; }
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === '|' && depth === 0) { parts.push(''); continue; }
    parts[parts.length - 1] += ch;
  }
  return parts.map((s) => s.trim());
}

/** Breaks a command line into lines of "piece: meaning". Unknown commands get an honest answer. */
export function explain(line: string, lang: Lang): string {
  line = line.replace(/[\x00-\x1f\x7f]/g, ' '); // the answer is echoed to the terminal: no escape sequences
  const segments = splitPipes(line);
  if (segments.length > 1 && segments.every(Boolean)) return segments.map((s) => explainOne(s, lang)).join(`\n${PIPE[lang]}\n`);
  return explainOne(line, lang);
}

function explainOne(line: string, lang: Lang): string {
  // A quoted text is one piece: awk '{print $NF}' is a single program.
  const words: string[] = line.match(/(?:'[^']*'|"[^"]*"|\S)+/g) ?? [];
  if (words.length === 0) {
    return lang === 'en' ? 'Type explain followed by a command, for example: explain ls -a' : 'Escribe explica seguido de un comando, por ejemplo: explica ls -a';
  }
  const [cmd, ...rest] = words;
  const help = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : undefined; // not constructor, toString...
  if (!help) {
    return lang === 'en' ? `Kage does not know "${cmd}" yet.` : `Kage todavía no conoce «${cmd}».`;
  }
  const out = [`${cmd}: ${help.what[lang]}`];
  let operandsOnly = false;
  for (const word of rest) {
    if (word === '--' && !operandsOnly) {
      operandsOnly = true;
      out.push(`  --: ${END_OF_OPTIONS[lang]}`);
      continue;
    }
    if (Object.hasOwn(REDIRECT, word)) { out.push(`  ${word}: ${REDIRECT[word][lang]}`); continue; }
    if (word.startsWith('<')) {
      out.push(`  ${word}: ${lang === 'en' ? `feeds the file ${word.slice(1)} to the command` : `le pasa al comando el archivo ${word.slice(1)}`}`);
      continue;
    }
    if ((cmd === 'head' || cmd === 'tail') && /^-\d+$/.test(word) && !operandsOnly) {
      const n = word.slice(1);
      const which = { head: { en: 'first', es: 'primeras' }, tail: { en: 'last', es: 'últimas' } }[cmd];
      out.push(`  ${word}: ${lang === 'en' ? `only the ${which.en} ${n} lines` : `solo las ${which.es} ${n} líneas`}`);
      continue;
    }
    if (cmd === 'chmod') {
      const mode = chmodMode(word, lang);
      if (mode) { out.push(`  ${word}: ${mode}`); continue; }
    }
    if (word.startsWith('-') && !operandsOnly && help.options) {
      const whole = help.options[word];
      if (whole) { out.push(`  ${word}: ${whole[lang]}`); continue; }
      // An option with its value attached: -d, or -f3
      const valued = help.valued?.includes(word.slice(0, 2)) ? help.options[word.slice(0, 2)] : undefined;
      if (valued) { out.push(`  ${word}: ${valued[lang]}`); continue; }
      // Grouped short options: -la = -l -a
      for (const c of word.slice(1)) {
        const opt = help.options[`-${c}`];
        out.push(`  -${c}: ${opt ? opt[lang] : lang === 'en' ? 'an option Kage does not cover yet' : 'una opción que Kage aún no explica'}`);
      }
      continue;
    }
    out.push(`  ${word}: ${lang === 'en' ? 'what the command works on (a file, folder or text)' : 'sobre qué trabaja el comando (un archivo, carpeta o texto)'}`);
  }
  return out.join('\n');
}
