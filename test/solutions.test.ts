// Automatic validation of every challenge: run its setup in a throwaway home with the host's sh,
// then check that the reference solution yields a flag checkFlag accepts and that a wrong approach does not.
// shortcut: host sh/coreutils stand in for the guest's BusyBox; e2e/challenge.spec.ts solves every challenge in the real guest.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkFlag, parseChallenges, type Challenge } from '../src/lib/challenges';
import { LEVEL4 } from './level4';

// good: what a student types after the third hint. bad: the tempting wrong move the challenge teaches against.
const SOLUTIONS: Record<string, { good: string; bad: string[]; guest?: true }> = {
  '01-first-steps': { good: 'cd ~/tatami/01 && cat scroll.txt', bad: ['ls ~/tatami/01'] },
  '02-hidden-files': { good: 'ls -a ~/tatami/02 && cat ~/tatami/02/.shadow', bad: ['cat ~/tatami/02/*'] },
  '03-lost-in-the-forest': { good: 'find ~/tatami/03 -name "*.txt" -exec cat {} \\;', bad: ['ls ~/tatami/03/forest', 'cat ~/tatami/03/forest/*/*/leaves.txt'] },
  '04-needle-in-a-haystack': { good: 'grep DOJO ~/tatami/04/haystack.txt', bad: ['head ~/tatami/04/haystack.txt', 'tail ~/tatami/04/haystack.txt'] },
  '05-locked-scroll': { good: 'chmod u+r ~/tatami/05/scroll.txt && cat ~/tatami/05/scroll.txt', bad: ['cat ~/tatami/05/scroll.txt'] },
  '06-loudest-chant': {
    good: 'sort ~/tatami/06/chants.txt | uniq -c | sort -n | tail -1 | awk \'{print "DOJO{" $2 "}"}\'',
    // the first word, and the runner-up: counting by eye picks one of these
    bad: ['grep DOJO ~/tatami/06/chants.txt', 'echo "DOJO{$(head -1 ~/tatami/06/chants.txt)}"', 'echo "DOJO{$(sort ~/tatami/06/chants.txt | uniq -c | sort -n | tail -2 | head -1 | awk \'{print $2}\')}"'],
  },
  '07-sealed-scroll': { good: 'zcat ~/tatami/07/scroll.gz', bad: ['grep -a DOJO ~/tatami/07/scroll.gz', 'cat ~/tatami/07/scroll.gz'] },
  '08-dash-scroll': { good: 'cd ~/tatami/08 && cat ./-scroll.txt', bad: ['cd ~/tatami/08 && cat -scroll.txt', 'cd ~/tatami/08 && cat *'] },
  '09-black-belt-ledger': {
    good: 'grep ",black," ~/tatami/09/ledger.csv | cut -d, -f3 | awk \'{print "DOJO{" $0 "}"}\'',
    // plain grep black also hits a name; the second field is the belt, not the code
    bad: ['grep DOJO ~/tatami/09/ledger.csv', 'echo "DOJO{$(grep black ~/tatami/09/ledger.csv | cut -d, -f3 | head -1)}"', 'echo "DOJO{$(grep ",black," ~/tatami/09/ledger.csv | cut -d, -f2)}"'],
  },
  '10-mirror-code': {
    good: "tr 'A-Za-z' 'N-ZA-Mn-za-m' < ~/tatami/10/scroll.txt",
    // only the capitals, or the wrong direction of a shift that is not 13
    bad: ['grep DOJO ~/tatami/10/scroll.txt', "tr 'A-Z' 'N-ZA-M' < ~/tatami/10/scroll.txt", "tr 'A-Za-z' 'B-ZAb-za' < ~/tatami/10/scroll.txt"],
  },
  // Level 3. Host-flavoured commands: GNU ps needs -eo args to list every process (BusyBox ps does by default).
  '11-hidden-ninja': {
    good: 'ps -eo args | grep -o "DOJO{[a-z_]*}" | head -1',
    bad: ['grep -r DOJO ~/tatami/11', 'cat ~/tatami/11/report.txt', 'ls -a ~/tatami/11'],
  },
  '12-night-schedule': {
    good: 'sh ~/tatami/12/jobs/sweep.sh',
    // every night at 03:30 is not "Sundays only"; every five minutes is not either
    bad: ['sh ~/tatami/12/jobs/backup.sh', 'sh ~/tatami/12/jobs/heartbeat.sh', 'cat ~/tatami/12/crontab'],
  },
  '13-noisy-drum': {
    // the drummer's PID as a student finds it: ps (host-flavoured), this home only
    good: 'kill $(ps -eo pid,args | grep "[.]drum.sh" | grep "$HOME" | awk \'{print $1}\'); sleep 1; cat ~/tatami/13/receipt.txt',
    // kill -9 stops it before it can write the receipt
    bad: ['kill -9 $(ps -eo pid,args | grep "[.]drum.sh" | grep "$HOME" | awk \'{print $1}\'); sleep 1; cat ~/tatami/13/receipt.txt', 'cat ~/tatami/13/drum.log'],
  },
  // Ports need BusyBox inetd and telnet, which the host does not have: these run only in the real guest (e2e),
  // in BusyBox syntax. The test below checks that the e2e really runs every one of them.
  '14-open-doors': {
    guest: true,
    good: 'flag $(timeout 5 telnet 127.0.0.1 4545 2>/dev/null | grep -o "DOJO{[a-z_]*}")',
    bad: ['flag $(timeout 5 telnet 127.0.0.1 2323 2>/dev/null | grep -o "DOJO{[a-z_]*}")', 'flag $(grep -r -o "DOJO{[a-z_]*}" ~/tatami/14)'],
  },
  '15-busy-port': {
    guest: true,
    good: 'kill $(fuser 8080/tcp 2>/dev/null) && sleep 3 && flag $(timeout 5 telnet 127.0.0.1 8080 2>/dev/null | grep -o "DOJO{[a-z_]*}")',
    bad: ['flag $(timeout 5 telnet 127.0.0.1 8080 2>/dev/null | grep -o "DOJO{[a-z_]*}")', 'flag $(grep -r -o "DOJO{[a-z_]*}" ~/tatami/15)'],
  },
};

Object.assign(SOLUTIONS, LEVEL4);

const dir = new URL('../challenges/', import.meta.url);
const raw = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.yaml')).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]));
const challenges = parseChallenges(raw);
const homes: string[] = [];
afterAll(() => {
  for (const h of homes) {
    // Level 3 setups leave processes running (the ninja, the drum), listed in tatami/.procs: stop them first.
    let pids: number[] = [];
    try { pids = readFileSync(join(h, 'tatami/.procs'), 'utf8').split(/\s+/).filter(Boolean).map(Number); } catch { /* not level 3 */ }
    for (const pid of pids) {
      // never 0 or 1 (the runner's process group, init), and only if the PID is still this setup's, not a recycled one
      if (!Number.isInteger(pid) || pid <= 1) continue;
      let cmd = '';
      try { cmd = readFileSync(`/proc/${pid}/cmdline`, 'latin1'); } catch { continue; } // already gone
      if (cmd.includes(h) || cmd.includes('DOJO{')) try { process.kill(pid, 'SIGKILL'); } catch { /* raced */ }
    }
    rmSync(h, { recursive: true, force: true });
  }
});

/** Runs the setup as the guest does (as the unprivileged student), with /home/dojo moved to a throwaway home. */
function setUp(c: Challenge): string {
  const home = mkdtempSync(join(tmpdir(), 'dojo-'));
  homes.push(home);
  sh(home, c.setup.replaceAll('/home/dojo', home));
  return home;
}

function sh(home: string, script: string): string {
  try {
    return execFileSync('sh', ['-c', script], { env: { PATH: process.env.PATH, HOME: home, LC_ALL: 'C' }, cwd: home, encoding: 'latin1', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    return String((e as { stdout?: string }).stdout ?? ''); // a failing command (permission denied, bad option) still counts as an attempt
  }
}

const flagsIn = (out: string) => [...out.matchAll(/DOJO\{[^}\s]*\}/g)].map((m) => m[0]);
const accepted = async (c: Challenge, out: string) => (await Promise.all(flagsIn(out).map((f) => checkFlag(c, f)))).some(Boolean);

describe('solutions', () => {
  it('every challenge has a reference solution and nothing else does', () => {
    expect(challenges.map((c) => c.id).sort()).toEqual(Object.keys(SOLUTIONS).sort());
  });

  const e2e = readFileSync(new URL('../e2e/challenge.spec.ts', import.meta.url), 'utf8');
  it('the e2e runs every level 4 attempt in the real guest', () => expect(e2e).toContain("from '../test/level4'"));
  for (const c of challenges.filter((c) => SOLUTIONS[c.id]?.guest && !LEVEL4[c.id])) {
    it(`${c.id}: the e2e runs its reference solution and every wrong move in the real guest`, () => {
      for (const cmd of [SOLUTIONS[c.id].good, ...SOLUTIONS[c.id].bad]) expect(e2e, cmd).toContain(cmd);
    });
  }

  for (const c of challenges.filter((c) => !SOLUTIONS[c.id]?.guest)) {
    describe(c.id, () => {
      it('the reference solution yields an accepted flag; variants of it do not', async () => {
        const out = sh(setUp(c), SOLUTIONS[c.id].good);
        expect(await accepted(c, out), out).toBe(true);
        const flag = flagsIn(out)[0];
        expect(await checkFlag(c, `  ${flag}\n`)).toBe(true);
        for (const v of ['DOJO{wrong}', '', flag.toLowerCase(), flag.toUpperCase()].filter((v) => v !== flag)) expect(await checkFlag(c, v), v).toBe(false); // a flag of digits has no upper case
      });

      for (const bad of SOLUTIONS[c.id].bad) {
        // root reads files without permission bits, so the locked scroll can only be tested as a normal user
        it.skipIf(c.id === '05-locked-scroll' && process.getuid?.() === 0)(`does not give the flag away to: ${bad}`, async () => {
          const home = setUp(c);
          // A typo in a path would make the wrong move "fail" for the wrong reason: every named path must exist.
          for (const [, rel] of bad.matchAll(/~\/(tatami\/[\w./-]*[\w/])/g)) expect(existsSync(dirname(join(home, rel))), rel).toBe(true); // the folder: a file may only appear later (a receipt)
          const out = sh(home, bad);
          expect(await accepted(c, out), out).toBe(false);
        });
      }
    });
  }
});
