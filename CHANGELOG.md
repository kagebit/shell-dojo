# Changelog

## Unreleased

## 0.4.0 (2026-12-28)

- The front page is now the dojo floor: twenty mats walked with `cd`, with one prompt for the whole page.
- Published on Cloudflare Pages, with the source of the Linux image beside it.

- Anti-copy layer for the production build (`deploy/README.md`): AI crawlers refused (`robots.txt` and a CloudFront function), a trap link, our own scripts obfuscated, no source maps. It raises the cost of copying; it cannot prevent it.
- A real 404 page, so the host does not answer unknown addresses with the front page.
- Landing page (EN/ES): the page is a terminal on ink with a small preview that answers `hint`, a belt bar that shows your progress (it only reads the stored progress), how it works, the four levels, teachers and FAQ. Challenge counts and "planned" labels come from `challenges/` and `challenges/plan.json`; `test/landing.test.ts` renders the page and fails if they disagree.
- **Routes:** the dojo moved to `/dojo/` and `/es/dojo/`; `/` and `/es/` are the landing and forward old `#NN-challenge` links to the dojo.
- Teacher mode: `/teachers/` and `/es/profes/` build a class link (`?set=1,4,16`) that narrows the dojo to those challenges. No accounts, nothing new stored; numbers that match no challenge are ignored, and a link with none shows the whole dojo and says so.
- Level 4 complete: two more challenges, EN/ES with three hints each: the heavy bag (add up bytes per destination with `awk` and compare with a list of trusted addresses) and the last kata (the intruder's session leads to a port on 127.0.0.1 whose answer is written in base64: `netstat`, `telnet`, `base64 -d`). Twenty in total, still on the same image. `explain` knows `base64 -d`.
- Level 4 (black belt), three challenges, EN/ES with three hints each: the restless night (count the failed logins of a log: `grep`, `awk`, `sort | uniq -c`), find the intruder (join a login log and a session log) and the back door (`netstat`: a port that is not on the allowed list and the connections established to it). Eighteen in total, on the same image: no rebuild. The log challenges use documentation addresses only (RFC 5737).
- Challenge 18 keeps connections open on 127.0.0.1 with BusyBox `inetd` serving `/bin/cat` and `telnet` callers started by the student; the `inetd` test now allows `cat` besides `echo`.
- The attempts of level 4, right and wrong, live in `test/level4.ts` and run both on the host and in the real guest (18 only in the guest).
- `explain` knows `awk`, `grep -c` and `-o`, `netstat -a`, and keeps a quoted text as one piece.

## 0.3.0 (2026-11-28)

- Level 3 (processes, ports and cron), five challenges, EN/ES with three hints each: the hidden ninja (a running process carries the flag: `ps`), the night schedule (read a crontab's five time fields), the noisy drum (`kill` lets a process clean up and leave a receipt; `kill -9` does not), three open doors (`netstat -ltn` and `telnet` on 127.0.0.1) and the busy port (`fuser 8080/tcp` and `kill`). Fifteen in total, on the same image: the services are BusyBox `inetd` started by the student on high ports of 127.0.0.1 only, serving `/bin/echo`, and a test checks every `inetd` line.
- Level 3 keeps one set of background processes at a time (`~/tatami/.procs`): a setup stops the previous set and waits for it, so Restart and switching challenges free the ports. Scripts and configs are deleted once they have been read (the drummer and the gate delete their own script; configs go once the port listens), and every loop ends within about an hour.
- **Security:** the student's processes no longer inherit `dojod`'s read end of the control port (`3<&-` in `asStudent`); the e2e checks it in the real guest.
- Setups start background processes as the student; the host tests stop them afterwards, only if the PID still belongs to the setup. The two port challenges need `inetd` and `telnet`, which the host does not have: their solution, wrong moves and a Restart run in the real guest (e2e), and a unit test checks the e2e covers them.
- `explain` knows `ps` (`-o`), `kill` (`-9`, `-KILL`, `-15`, `-TERM`), `sleep`, `&`, `sh`, `netstat`, `fuser` and `telnet`.

## 0.2.0 (2026-11-28)

- Five new level-2 challenges, EN/ES with three hints each: the loudest chant (pipes, `sort | uniq -c`), the sealed scroll (`zcat` on a `.gz`), a name that looks like an option (`./-name`, `--`), the black belt ledger (`grep` + `cut` on a CSV) and the sensei's secret code (`tr`, ROT13, `<`). Ten in total. They run on the v0.1.0 image: no rebuild.
- Every challenge is validated automatically: the tests run its setup in a throwaway home, check that the reference solution yields an accepted flag and that the tempting wrong moves (for example `grep` on the `.gz`, `cat *` on the dash file, or a plain `grep black` that also hits a name) do not. The e2e solves all ten in the real guest.
- **Security:** challenge setups run as the student (`su -s /bin/sh dojo`), no longer as root. Before, a symlink the student planted in `~/tatami` (for example to `/etc`) let a root setup delete or write through it, and its final `chown -R` could hand system files to the student. The e2e plants such a link in the real guest and checks that `/etc` is untouched.
- `explain` understands pipes (each command, then what `|` does; a `|` inside quotes or `$( )` is not a pipe), `<`, `<file`, `>`, `>>`, `sort`, `uniq`, `zcat`, `gunzip`, `gzip`, `cut` (also `-d,` and `-f3` with the value glued on), `tr`, `--`, and `head`/`tail` with `-n` or `-NUMBER`. Names like `constructor` are unknown commands instead of an error, and control characters are not echoed back to the terminal.
- Opening the dojo without a challenge in the URL resumes at the first unsolved one.
- Hint, explain and restart stay disabled until every setup sent has been answered (READY), so they never act on a half-built folder; if an answer never comes, they come back after 30 s and Kage says so. The e2e waits for READY instead of a fixed 1.5 s.

## 0.1.0 (2026-11-22)

- Real Linux in the browser: Buildroot 2026.08.2 image (i686, Linux 7.1.13, BusyBox 1.38.0, musl), one 8.6 MB `bzImage`, booted by v86 with SeaBIOS.
- Challenge engine: YAML challenges with a JSON Schema, EN/ES texts, setup scripts, SHA-256 flags and three hints.
- Commands inside the terminal: `hint`/`pista`, `explain`/`explica`, `flag`.
- Five challenges, levels 1–2: first steps, hidden files, find, grep, permissions.
- Challenge screen (desktop-first) with Kage, hint dots, level belt, progress in localStorage with export, and a "Best on desktop" notice on small screens.
- Licences page (EN/ES), CSP and security headers for Cloudflare Pages.
- Tests: unit (vitest) and an e2e that boots the real image and solves challenge 1 with axe and the production CSP.
