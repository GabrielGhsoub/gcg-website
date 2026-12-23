#!/bin/sh
# Recreates the container that counts visits to gcginnovate.com (see README.md beside
# server.py in the site's repo, server/visits/). Safe to run again after changing server.py:
# the numbers live in /opt/gcg-visits/data and are kept.
set -e
mkdir -p /opt/gcg-visits/data
chown 65534:65534 /opt/gcg-visits/data
chmod 700 /opt/gcg-visits/data
docker rm -f gcg-visits >/dev/null 2>&1 || true
docker run -d --name gcg-visits \
  --restart unless-stopped \
  --network mailcowdockerized_mailcow-network \
  --read-only --cap-drop ALL --security-opt no-new-privileges \
  --user 65534:65534 --memory 64m --cpus 0.25 --pids-limit 64 \
  --log-opt max-size=1m --log-opt max-file=3 \
  -v /opt/gcg-visits/server.py:/app/server.py:ro \
  -v /opt/gcg-visits/data:/data \
  python:3.12-alpine python3 -u /app/server.py
