# shell-dojo

**Learn Linux by doing. Right here.** Linux challenges with a real terminal in your browser and a sensei, Kage, who gives hints. No accounts, nothing to install, nothing leaves the page.

[Español](README.es.md)

**Status:** v1.0 in preparation (20 challenges, 4 levels, teacher mode). Last tagged release: v0.3.0. Live at [kagebit-dojo.pages.dev](https://kagebit-dojo.pages.dev).

[![Video: Kage jumps across the tatami to challenge 9, a command is typed in the terminal and the flag is accepted](docs/media/demo-en.webp)](docs/media/demo-en.mp4)

<sub>12 s. Click it to open the video with sound.</sub>

## What it is

- A real 32-bit Linux (kernel 7.1 + BusyBox, ~9 MB (8.4 MiB)) running in your browser with [v86](https://github.com/copy/v86). It boots in a few seconds and has no network.
- Challenges in English and Spanish. Each one has a story, a goal, a flag to find and three hints that go from a nudge to the answer.
- Inside the terminal: `hint` / `pista` for the next hint, `explain <command>` / `explica <command>` to break a command down, `flag DOJO{...}` to submit.
- Progress stays in your browser (localStorage) and can be exported as JSON.
- Desktop-first: on a phone you can read the challenge, and the page tells you why the terminal wants a keyboard.

There are 20 challenges: levels 1–2 (files, hidden files, finding things, grep, permissions, pipes, compressed files, names that look like options, columns with cut, and tr), level 3 (processes, cron, signals and ports) and level 4 (logs, finding an intruder, traffic and connections), all inside the guest, whose only network is 127.0.0.1. A front page (`/`) shows the four belts with your progress, the dojo is at `/dojo/` (old `/#challenge` links are forwarded) and teachers build a class link at `/teachers/` (`?set=1,4,16`, no accounts). The challenge numbers on the front page come from `challenges/`, with `challenges/plan.json` saying how many each level is meant to have; a test fails if the page disagrees.

![shell-dojo landing page: the tatami with one mat per challenge and a command line at the bottom](docs/media/readme-hero.png)

## Run it locally

Needs Node 22 and, for the guest image, Debian or Arch (see [image/README.md](image/README.md)).

```bash
npm ci
image/build.sh legal       # builds the Linux image with Buildroot (1–2 h the first time; or copy a built one into image/out/)
image/fetch-bios.sh        # SeaBIOS for v86, pinned and hash-checked
npm run v86                # copies runtime, BIOS and image into public/v86/
npm run build && npm run preview
```

Tests: `npm test` (unit: challenge schema, every flag, protocol, explain, progress) and `npx playwright test` (boots the real image, solves the challenges, checks the hardening, axe and the production CSP).

## How it works

The terminal is the guest's first serial port, wired to [xterm.js](https://xtermjs.org). A second serial port is a small control channel: the page sends each challenge's setup script, and the guest's `hint`, `flag` and `explain` commands ask the page for their answer. Flags are checked by SHA-256 in the browser. Details in [image/README.md](image/README.md) and [docs/threat-model.md](docs/threat-model.md).

## Writing a challenge

One file per challenge in `challenges/<nn>-<slug>.yaml`, validated by [challenges/schema.json](challenges/schema.json): title, story, goal, concept (EN and ES), three hints, `flag_sha256` and a `setup` shell script that runs as the unprivileged user `dojo` in the guest and only touches `/home/dojo/tatami`. The tests check that the flag written by the setup matches the hash.

It is a dojo, not an exam: the flags are in the page source for anyone who looks. Nothing is graded.

## Licences

- Code: [MIT](LICENSE). Challenge texts, hints and explanations: [CC BY 4.0](LICENSE-CONTENT).
- The guest image is built from GPL-2.0 (Linux, BusyBox) and LGPL-3.0 (SeaBIOS) software. Their complete source is published with the site, at [source/image-b94a03ac](https://kagebit-dojo.pages.dev/source/image-b94a03ac/); see [docs/gpl-notes.md](docs/gpl-notes.md).
- v86 is BSD-2-Clause, xterm.js is MIT, the fonts are OFL-1.1.

Security: [SECURITY.md](SECURITY.md).

---

shell-dojo by kagebit · Kage is the kagebit mascot.
