# Security

Report problems privately to `kagebit.factoid863@aleeas.com`. Please don't open a public issue for a vulnerability.

What matters most here:
- any way for the page to send something out (a request, a beacon, a referrer, a third-party resource): the Linux guest has no network and the page has no `fetch`;
- any way for text from the guest (terminal output, the control channel) to run as code or markup on the page;
- any way for the student account `dojo` to become root inside the guest (BusyBox has no setuid bit and root is locked).

Cheating is not a security problem: the flags are in the page source on purpose.

The page ships a Content Security Policy (`public/_headers`), and `e2e/challenge.spec.ts` runs with that policy applied.
