#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./build-prod.sh               # uses VITE_API_BASE env or default
#   VITE_API_BASE=https://api.clipvive.com ./build-prod.sh
#   ./build-prod.sh https://api.clipvive.com

# first arg overrides env
if [ "$#" -ge 1 ] && [ -n "$1" ]; then
  export VITE_API_BASE="$1"
fi

# default fallback
: "${VITE_API_BASE:=https://api.clipvive.com}"

echo "Building frontend for production with VITE_API_BASE=$VITE_API_BASE"

# ensure node modules installed: prefer npm ci in CI; fallback to npm install locally
if [ -f package-lock.json ]; then
  npm ci
else
  npm install
fi

# Export build-time env var for Vite
export VITE_API_BASE

# run build
npm run build

# prepare deployment dir (change if you want another)
DEPLOY_DIR="/var/www/clipvive-frontend"
TMP_BACKUP="/tmp/clipvive-frontend-backup-$(date +%s).tar.gz"

echo "Backing up previous deployment (if exists) to $TMP_BACKUP"
if [ -d "$DEPLOY_DIR" ]; then
  sudo tar -czf "$TMP_BACKUP" -C "$(dirname "$DEPLOY_DIR")" "$(basename "$DEPLOY_DIR")" || true
fi

# ensure deploy dir exists and correct owner
sudo mkdir -p "$DEPLOY_DIR"
sudo chown "$(id -u):$(id -g)" "$DEPLOY_DIR"

# copy build output (dist or build depending on your Vite config)
# Vite default output is "dist"
BUILD_DIR="dist"
if [ ! -d "$BUILD_DIR" ]; then
  echo "Error: build output dir '$BUILD_DIR' not found"
  exit 1
fi

# sync files (preserve permissions). Use rsync to be atomic-ish.
rsync -a --delete "$BUILD_DIR"/ "$DEPLOY_DIR"/

# set correct ownership for nginx to serve
sudo chown -R www-data:www-data "$DEPLOY_DIR"
sudo find "$DEPLOY_DIR" -type d -exec chmod 755 {} +
sudo find "$DEPLOY_DIR" -type f -exec chmod 644 {} +

echo "Build & deploy complete. files copied to $DEPLOY_DIR"

# reload nginx to be safe (only if nginx is present)
if command -v nginx >/dev/null 2>&1; then
  echo "Testing nginx config and reloading..."
  sudo nginx -t && sudo systemctl reload nginx || echo "nginx reload failed (check manually)"
fi

echo "Done."
