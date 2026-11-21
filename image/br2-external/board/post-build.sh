#!/bin/sh
# Buildroot post-build: command aliases and a friendly prompt.
set -e
T="$1"
for n in hint pista flag explain explica; do ln -sf dojo-cmd "$T/usr/bin/$n"; done
cat > "$T/etc/profile.d/dojo.sh" <<'EOF'
export PS1='\u@dojo:\w\$ '
cd "$HOME"
EOF
