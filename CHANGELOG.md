# Changelog

## 0.1.0 (2026-11-22)

- Real Linux in the browser: Buildroot 2026.08.2 image (i686, Linux 7.1.13, BusyBox 1.38.0, musl), one 8.6 MB `bzImage`, booted by v86 with SeaBIOS.
- Challenge engine: YAML challenges with a JSON Schema, EN/ES texts, setup scripts, SHA-256 flags and three hints.
- Commands inside the terminal: `hint`/`pista`, `explain`/`explica`, `flag`.
- Five challenges, levels 1–2: first steps, hidden files, find, grep, permissions.
- Challenge screen (desktop-first) with Kage, hint dots, level belt, progress in localStorage with export, and a "Best on desktop" notice on small screens.
- Licences page (EN/ES), CSP and security headers for Cloudflare Pages.
- Tests: unit (vitest) and an e2e that boots the real image and solves challenge 1 with axe and the production CSP.
