# GPL notes for the guest image

Primary source: the GPL-2.0 text shipped in the Buildroot 2026.08.2 tarball (`COPYING`), read on
2026-11-21. This is a working summary for this project, not legal advice.

## What section 3 asks when we serve `bzImage`

Serving the image from the website is distributing the kernel and BusyBox (GPL-2.0-only) in object form.
Section 3 gives three options; the one that fits a static website is the last paragraph of section 3:

> "offering equivalent access to copy the source code from the same place counts as distribution"

So: **publish the complete corresponding source on the same site as the image.** That avoids the
three-year written offer of option 3(b). Option 3(c) does not apply (we build the binaries ourselves).

"Complete corresponding source" (same section): all the source of every module, "plus the scripts used to
control compilation and installation". For us that means:

- `legal-info/` from `image/build.sh legal` (package sources, Buildroot patches, the Buildroot and kernel
  configs, the licence manifest and texts);
- the Buildroot 2026.08.2 tarball itself (Buildroot's manual recommends shipping it too);
- this repo's `image/` folder (defconfig, fragments, overlay, `build.sh`), which is MIT and public anyway.

## BIOS (LGPL-3.0)

`COPYING.LESSER` from the v86 repo, section 4, asks to convey the "Minimal Corresponding Source". We
serve `COPYING.LESSER`, `seabios.config`, `fetch-and-build-seabios.sh` and the SeaBIOS `rel-1.16.2`
source next to the BIOS files.

## Not verified

- gnu.org did not answer when the licences were researched (2026-11-21), so the FSF's GPL FAQ was not read.
- Whether `make legal-info` covers every package fully: Buildroot's manual warns its metadata may be
  incomplete. Check `legal-info/manifest.csv` by hand before publishing.
- The SeaBIOS headers say "GNU LGPLv3"; whether that is "-only" or "-or-later" was not confirmed.
