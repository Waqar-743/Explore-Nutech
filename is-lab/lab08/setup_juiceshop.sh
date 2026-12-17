#!/usr/bin/env bash
#
# IS Lab 8 - Database Security Assessment with OWASP ZAP and Juice Shop
# Setup helper for your OWN Ubuntu VM (authorized lab environment only).
#
# What it does:
#   1. Installs Node.js (current Juice Shop needs Node 22-26; the handout's
#      Node 18 no longer works with the latest release).
#   2. Clones and installs OWASP Juice Shop (a deliberately vulnerable app
#      made by OWASP for security training).
#   3. Installs nmap and OWASP ZAP (zaproxy) so you can scan it.
#   4. Starts Juice Shop on http://localhost:3000
#
# Run it on your VM:
#   chmod +x setup_juiceshop.sh
#   ./setup_juiceshop.sh
#
# Only test Juice Shop running on your own machine. Do not point these tools
# at any site or service you do not own or have written permission to test.

set -e

echo "=== [1/5] Updating package lists ==="
sudo apt update

echo "=== [2/5] Installing Node.js 22 (LTS) ==="
# Current Juice Shop (v20.x) requires Node 22-26. The lab's setup_18.x is
# outdated, so we use setup_22.x instead.
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt install -y nodejs
fi
echo "Node: $(node -v)   NPM: $(npm -v)"

echo "=== [3/5] Installing git, nmap and OWASP ZAP ==="
sudo apt install -y git nmap
# ZAP via snap (as in the lab handout). If snap is unavailable, install the
# Linux installer from https://www.zaproxy.org/download/ instead.
if command -v snap >/dev/null; then
  sudo snap install zaproxy --classic || echo "snap install failed - download ZAP manually from zaproxy.org"
else
  echo "snapd not found - download ZAP manually from https://www.zaproxy.org/download/"
fi

echo "=== [4/5] Cloning and installing Juice Shop ==="
if [ ! -d juice-shop ]; then
  git clone https://github.com/juice-shop/juice-shop.git --depth 1
fi
cd juice-shop
npm install            # warnings during install are normal; ignore them

echo "=== [5/5] Starting Juice Shop on http://localhost:3000 ==="
echo "Open a second terminal and run:  nmap localhost   (port 3000 should be open)"
echo "Then browse to http://localhost:3000  and start ZAP with:  zaproxy"
echo "Press Ctrl+C to stop the server."
npm start
