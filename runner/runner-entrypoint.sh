#!/bin/bash
set -euo pipefail

# The bind mount hides the runner files baked into /home/runner. Seed the
# persistent host directory once; the runner process runs as root in the
# container and owns its configuration and work data.
if [ ! -e /home/runner/.runner-image-seeded ]; then
  cp -R --update=none /opt/actions-runner/. /home/runner/
  touch /home/runner/.runner-image-seeded
fi

# Add files from a newer image without overwriting persisted runner state.
cp -R --update=none /opt/actions-runner/. /home/runner/

exec "$@"
