# The shell-dojo guest image

shell-dojo runs a small 32-bit Linux inside your browser with [v86](https://github.com/copy/v86).
This folder builds that Linux. **No binary is committed to git:** everything is built or fetched into
`image/out/`, which is ignored, and every download is checked against a SHA-256 recorded here.

## What is inside

| Piece | Version | Licence | Where it comes from |
|---|---|---|---|
| Buildroot (build system) | 2026.08.2 | GPL-2.0-or-later | `https://buildroot.org/downloads/buildroot-2026.08.2.tar.xz`, SHA-256 `bc9497c8…8705` (from the official `.sign` file) |
| Linux kernel | 7.1.13 (Buildroot's default for 2026.08.2) | GPL-2.0-only | Buildroot's mirror `sources.buildroot.net`, hash checked by Buildroot |
| BusyBox (shell and tools) | Buildroot's default for 2026.08.2 | GPL-2.0-only | Same |
| musl libc + the GCC toolchain used to build | Buildroot's defaults | MIT (musl); GPL (toolchain, not shipped) | Same |
| SeaBIOS rel-1.16.2 + SeaVGABIOS (`seabios.bin`, `vgabios.bin`) | built by the v86 project | LGPL-3.0 | `github.com/copy/v86/bios` at commit `678e287a`, hashes in `fetch-bios.sh` |

Exact versions of every package end up in `legal-info/manifest.csv` after `build.sh legal`.

## How to build

Debian 13 (WSL works). Buildroot needs these Debian packages (all from the official repos):
`build-essential bc rsync file cpio unzip wget gpg perl python3`.

```bash
image/build.sh legal   # ~1–2 h the first time at -j2; output: image/out/bzImage + .sha256
image/fetch-bios.sh    # SeaBIOS + SeaVGABIOS, pinned and hash-checked
npm run v86            # copies runtime, BIOS and image into public/v86/ (ignored)
node scripts/boot-check.mjs   # boots it in headless Chromium and waits for the prompt
```

`build.sh` refuses to start with less than 10 GB free disk or 2 GB of free RAM, or while another `make`
is running. It compiles with at most 2 jobs (`BR2_JLEVEL=2`) and keeps the build tree outside the repo
(`~/.cache/shell-dojo-image`, override with `SHELLDOJO_WORK`).

## Configuration

- `br2-external/configs/shelldojo_defconfig`: i686, musl, kernel from Linux's `i386_defconfig` plus
  `board/linux.fragment` (no modules, no SMP, no graphics, sound, USB or wireless; 4 serial ports),
  root filesystem as an initramfs inside the `bzImage` (one file to download).
- `board/busybox.fragment`: adds `timeout`.
- `board/users.txt`: the student account `dojo` (password `dojo`, only meaningful inside the emulator).
- `overlay/`: `inittab` (logs `dojo` in on `ttyS0`), `dojod` and `dojo-cmd` (below).
- Downloads only from `sources.buildroot.net` (`BR2_PRIMARY_SITE_ONLY`).

## How the page talks to the guest

The terminal is `ttyS0`. A second serial port, `ttyS1`, is a control channel used by `dojod` (runs as
root). The page sends one line per message: `SETUP <base64 script>` prepares a challenge and the guest
answers `READY`; the student's `hint`/`pista`, `flag` and `explain`/`explica` write a line to a FIFO that
`dojod` forwards to the page, and the page answers with `REPLY <base64 text>`. Nothing leaves the browser:
the guest has no network.

## Licences and sources (before publishing the image)

Serving `bzImage` and the BIOS to visitors is distribution of GPL-2.0 and LGPL-3.0 software. Before the
site goes public:

1. Run `image/build.sh legal`. Buildroot writes `legal-info/` with every package's source, patches,
   the configs, a manifest and the licence texts.
2. Publish `legal-info/` and the exact Buildroot tarball next to the image, and link it from the site.
3. For the BIOS: publish `COPYING.LESSER`, `seabios.config` and `fetch-and-build-seabios.sh` (fetched by
   `fetch-bios.sh`) and point to the SeaBIOS `rel-1.16.2` source.

What the GPL-2.0 text itself requires is summarised in `../docs/gpl-notes.md`; open points are in
`_hq/OPEN_QUESTIONS.md`.
