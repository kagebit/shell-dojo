# Changelog

## Unreleased

- Three new level-2 challenges, EN/ES with three hints each: the loudest chant (pipes, `sort | uniq -c`), the sealed scroll (`zcat` on a `.gz`) and a name that looks like an option (`./-name`, `--`). Eight in total. They run on the v0.1.0 image: no rebuild.
- Every challenge is validated automatically: the tests run its setup in a throwaway home, check that the reference solution yields an accepted flag and that the tempting wrong move (for example `grep` on the `.gz`, or `cat *` on the dash file) does not. The e2e solves all eight in the real guest.
- `explain` understands pipes (each command, then what `|` does), `sort`, `uniq`, `zcat`, `gunzip`, `gzip` and `--`.
- Opening the dojo without a challenge in the URL resumes at the first unsolved one.
- Hint, explain and restart stay disabled while a challenge is being set up, so they never act on a half-built folder; the e2e waits for that instead of a fixed 1.5 s.

## 0.1.0 (2026-11-22)

- Real Linux in the browser: Buildroot 2026.08.2 image (i686, Linux 7.1.13, BusyBox 1.38.0, musl), one 8.6 MB `bzImage`, booted by v86 with SeaBIOS.
- Challenge engine: YAML challenges with a JSON Schema, EN/ES texts, setup scripts, SHA-256 flags and three hints.
- Commands inside the terminal: `hint`/`pista`, `explain`/`explica`, `flag`.
- Five challenges, levels 1–2: first steps, hidden files, find, grep, permissions.
- Challenge screen (desktop-first) with Kage, hint dots, level belt, progress in localStorage with export, and a "Best on desktop" notice on small screens.
- Licences page (EN/ES), CSP and security headers for Cloudflare Pages.
- Tests: unit (vitest) and an e2e that boots the real image and solves challenge 1 with axe and the production CSP.
