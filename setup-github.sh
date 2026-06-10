#!/bin/bash
set -e
echo ""
echo "❄️  SubZero — GitHub Setup"
echo "--------------------------"

if ! command -v gh &> /dev/null; then
  echo "Install GitHub CLI first: brew install gh"
  exit 1
fi

if ! gh auth status &> /dev/null; then
  gh auth login
fi

[ ! -d ".git" ] && git init && echo "✓ Git initialized"

cp .env.example .env.local 2>/dev/null && echo "⚠️  Add your ANTHROPIC_API_KEY to .env.local" || true

git add .
git commit -m "Initial commit — SubZero subscription tracker" 2>/dev/null || echo "✓ Up to date"

gh repo create subzero \
  --public \
  --source=. \
  --remote=origin \
  --push \
  --description "❄️ Find and cancel wasted subscriptions — built with Next.js + Claude AI"

echo ""
REPO_URL=$(gh repo view --json url -q .url 2>/dev/null || echo "https://github.com/YOUR_USERNAME/subzero")
echo "✅ Live at: $REPO_URL"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Next → Deploy on Vercel"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  1. vercel.com/new"
echo "  2. Import 'subzero' repo"
echo "  3. Add env var: ANTHROPIC_API_KEY"
echo "  4. Deploy"
echo ""
