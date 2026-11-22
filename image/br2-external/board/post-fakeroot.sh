#!/bin/sh
# Runs after Buildroot's permission table: take the setuid bit off BusyBox, so su and
# friends cannot turn the student into root (the root account is also locked).
set -e
chmod 0755 "$1/bin/busybox"
