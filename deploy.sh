#!/bin/zsh
# Deploy Brief Builder to Netlify from this folder (on Steven's Mac).
# One time: npm install. Then: ./deploy.sh
set -e
cd "${0:A:h}"
git pull -q
python3 src/build.py
npx -y netlify-cli@17 deploy --prod --dir . --functions netlify/functions | grep -E "Website URL|Error|error"
