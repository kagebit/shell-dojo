# Threat model (short)

shell-dojo is a static site. Everything runs in the visitor's browser: the v86 emulator, a small Linux guest without network, xterm.js and the page script. There is no server code and no account.

| Asset | Threat | Control |
|---|---|---|
| The visitor's browser | Text from the guest (terminal output or control channel) runs as code on the page | Terminal output only goes to `xterm.write`; control messages are base64, decoded with `TextDecoder` and shown with `textContent`. No `innerHTML` with guest data. CSP: `script-src 'self' 'wasm-unsafe-eval'`, `connect-src 'self'`, `default-src 'none'`. |
| The visitor's tab | The guest floods the control channel | Control lines are capped at 64 KB (`LineSplitter`). |
| The guest | The student (`dojo`) becomes root | BusyBox installed without the setuid bit (`board/post-fakeroot.sh`), root login disabled. `dojod` is root but only reads the second serial port, which `dojo` cannot open; students write requests to a FIFO, and `dojod` only forwards them. |
| The guest | A reply meant for one command is read by another | Every request carries an id (`$$`); `dojo-cmd` ignores replies with another id and gives up after 5 s. |
| Progress in localStorage | A tampered value breaks the page | Values are type-checked and clamped on load. |
| Supply chain | A swapped Buildroot, BIOS or image | Buildroot tarball checked against the official SHA-256; packages checked by Buildroot's `.hash` files and fetched only from `sources.buildroot.net`; BIOS pinned to a v86 commit and SHA-256 (checked when fetched and when copied); the served `bzImage` must match the committed `image/bzImage.sha256`; npm packages pinned in `package-lock.json`. |
| Challenge files | A malicious challenge in a pull request | Setup scripts run as root inside the guest only (no network, the visitor's own sandbox). Review every `challenges/*.yaml` change; the tests check the schema and that setups stay under `/home/dojo/tatami`. |

Out of scope: bugs in v86 itself (an escape from the emulator would be a browser-level issue), and cheating (flags are public).

Not verified: the GPG signature of the Buildroot tarball (only its official SHA-256); runtime permissions of `/dev/ttyS1` were not inspected inside the guest.
