#!/usr/bin/env bash
set -e


ROOT_DIR="$(git rev-parse --show-toplevel)"
PORTFOLIO_DIR="$ROOT_DIR/portfolio-os"

if git diff --cached --name-only | grep -q "portfolio.json"; then
  echo "🔍 Detected changes to portfolio.json in staged commit."

  if [ -d "$PORTFOLIO_DIR" ]; then
    cd "$PORTFOLIO_DIR"
  else
    cd "$ROOT_DIR"
  fi

  echo "⚡ Running 'npm run index' to ensure SQLite and vector embeddings are fresh..."
  npm run index

  if git status --porcelain portfolio.db public/data/vectors.json | grep -q .; then
    echo "📦 Staging updated portfolio.db and public/data/vectors.json..."
    git add portfolio.db public/data/vectors.json
  fi
  echo "✓ Index freshness check passed."
fi

exit 0
