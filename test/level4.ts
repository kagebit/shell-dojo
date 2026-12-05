// Level 4 attempts, shared by the host tests (solutions.test.ts) and the real guest (e2e/challenge.spec.ts).
// Each command prints a flag or nothing; the e2e submits it as flag $(command).
// good: what a student works out after the third hint. bad: the tempting wrong move.

const top = (n = 'tail -1') => `sort -n | ${n} | awk '{print "DOJO{" $2 "_" $1 "}"}'`;
const failed = "grep FAILED ~/tatami/16/auth.log | awk '{print $NF}'";

const session = (pick: string) => `s=$(${pick} | awk '{print $NF}'); grep "$s " ~/tatami/17/sessions.log | awk '{print "DOJO{" $4 "}"}'`;
const accepted = 'grep ACCEPTED ~/tatami/17/auth.log';
// the address that got in after the most failures (the login log of challenge 17 or 20)
const intruder = (n = '17') => `a=$(for x in $(grep ACCEPTED ~/tatami/${n}/auth.log | awk '{print $(NF-1)}'); do echo "$(grep -c "FAILED.*from $x" ~/tatami/${n}/auth.log) $x"; done | sort -n | tail -1 | cut -d" " -f2)`;

const totals = "awk '{s[$4] += $8} END {for (a in s) print s[a], a}'";
const unknown = 'grep -v -e 192.0.2.10 -e 192.0.2.24 -e 198.51.100.5 ~/tatami/19/traffic.log';
// what the program on that port says after KATA, still written in base64
const heard = (port: string) => `timeout 5 telnet 127.0.0.1 ${port} 2>/dev/null | grep -o "KATA .*" | cut -d" " -f2 | tr -d "\r"`;

const connections = (port: string, flags = '-tn') => `echo "DOJO{${port}_"$(netstat ${flags} | grep -c "127.0.0.1:${port} ")"}"`;

export const LEVEL4: Record<string, { good: string; bad: string[]; guest?: true }> = {
  '16-restless-night': {
    good: `${failed} | sort | uniq -c | ${top()}`,
    // all lines (the busiest address is a regular), uniq without sort (the one burst wins), the runner-up
    bad: [
      `awk '{print $NF}' ~/tatami/16/auth.log | sort | uniq -c | ${top()}`,
      `${failed} | uniq -c | ${top()}`,
      `${failed} | sort | uniq -c | ${top('tail -2 | head -1')}`,
      'grep DOJO ~/tatami/16/auth.log',
    ],
  },
  '17-the-intruder': {
    good: `${intruder()}; ${session(`grep "ACCEPTED.*from $a " ~/tatami/17/auth.log`)}`,
    // the first or the last one who got in, and the sensei who mistyped once
    bad: [
      session(`${accepted} | head -1`),
      session(`${accepted} | tail -1`),
      session(`${accepted} | grep sensei`),
      'grep DOJO ~/tatami/17/auth.log ~/tatami/17/sessions.log',
    ],
  },
  // Ports need BusyBox inetd and telnet, which the host does not have: real guest only.
  '18-back-door': {
    guest: true,
    good: `p=$(for x in $(netstat -ltn | grep -o "127.0.0.1:[0-9]*" | cut -d: -f2); do grep -q "^$x " ~/tatami/18/services.txt || echo $x; done); echo "DOJO{"$p"_"$(netstat -tn | awk -v a=127.0.0.1:$p '$4 == a && $6 == "ESTABLISHED"' | wc -l)"}"`,
    // the busy allowed port; both ends of each connection; both ends plus the listener; no netstat at all
    bad: [
      `echo "DOJO{8000_"$(netstat -tn | awk '$4 == "127.0.0.1:8000" && $6 == "ESTABLISHED"' | wc -l)"}"`,
      connections('9001'),
      connections('9001', '-tan'),
      'grep -r DOJO ~/tatami/18',
    ],
  },
  '19-heavy-bag': {
    good: `awk 'NR == FNR {k[$1] = 1; next} !($4 in k) {s[$4] += $8} END {for (a in s) print s[a], a}' ~/tatami/19/known.txt ~/tatami/19/traffic.log | ${top()}`,
    // the trusted backup (biggest of all), the biggest single transfer, the address that appears the most
    bad: [
      `${totals} ~/tatami/19/traffic.log | ${top()}`,
      `${unknown} | awk '{print $8, $4}' | ${top()}`,
      `${unknown} | awk '{print $4}' | sort | uniq -c | ${top()}`,
      'grep -r DOJO ~/tatami/19',
    ],
  },
  // inetd and telnet again: real guest only.
  '20-last-kata': {
    guest: true,
    good: `${intruder('20')}; s=$(grep "ACCEPTED.*from $a " ~/tatami/20/auth.log | awk '{print $NF}'); p=$(grep "^$s " ~/tatami/20/sessions.log | awk '{print $NF}'); ${heard('$p')} | base64 -d`,
    // the port of the first who got in, of the one who mistyped, the answer without decoding it, no talking at all
    bad: [
      `${heard('3030')} | base64 -d`,
      `${heard('6060')} | base64 -d`,
      heard('5252'),
      'grep -r DOJO ~/tatami/20',
    ],
  },
};
