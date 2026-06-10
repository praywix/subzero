# ❄️ SubZero — Subscription Tracker & Canceller

> Find and kill every subscription you forgot about. Built with Next.js + Claude AI.

---

## What it does

- **Detects** all recurring subscriptions from bank transaction data
- **Flags** unused subscriptions bleeding your money
- **Live burning counter** — shows money leaving your account in real time
- **AI analysis** — waste score, top cuts, personalised savings breakdown  
- **One-tap cancel** — AI-written cancellation email + direct cancel links
- **Negotiation scripts** — AI-generated scripts to get discounts instead of cancelling
- **Mark as cancelled** — track what you've killed and what you've saved

---

## Deploy in 5 minutes

### 1. Get Anthropic API key
→ [console.anthropic.com](https://console.anthropic.com) → API Keys → Create Key

### 2. Push to GitHub
```bash
unzip subzero.zip -d ~/Desktop && cd ~/Desktop/subzero
chmod +x setup-github.sh && ./setup-github.sh
```

### 3. Deploy to Vercel
1. [vercel.com/new](https://vercel.com/new) → Import `subzero` repo
2. Add environment variable: `ANTHROPIC_API_KEY` = your key
3. Click **Deploy**

---

## Run locally

```bash
npm install
cp .env.example .env.local   # then add your ANTHROPIC_API_KEY
npm run dev
# → http://localhost:3000
```

---

## Project structure

```
subzero/
├── pages/
│   ├── index.js          # Landing page + full dashboard
│   ├── _app.js
│   └── api/
│       └── ai.js         # Claude API: analyse / cancel_letter / negotiate
├── lib/
│   └── subscriptions.js  # Mock data + helpers (replace with Basiq for prod)
├── styles/
│   ├── globals.css
│   └── Home.module.css
├── .env.example
├── vercel.json
└── setup-github.sh
```

---

## Making it real (production upgrades)

### Connect real bank data (Australia)
Use [Basiq API](https://basiq.io) — Australia's open banking platform.
```bash
# Basiq gives you read-only access to AU bank transactions
# Replace MOCK_TRANSACTIONS in lib/subscriptions.js with:
# GET https://au-api.basiq.io/users/{userId}/transactions
# Filter for recurring charges automatically
```

### Add auth
```bash
npm install @clerk/nextjs
# Wrap your app with ClerkProvider — full docs at clerk.com
```

### Add payments (Stripe)
```bash
npm install stripe @stripe/stripe-js
# Create $4.99/mo product in Stripe dashboard
# Add /api/checkout route
```

---

## Revenue model

| Stream | How | Potential |
|---|---|---|
| Pro subscriptions | $4.99/mo — unlimited subs, family sharing | $25K/mo at 5K users |
| Affiliate | Recommend better alternatives when users cancel | 15–30% commission |
| B2B / HR | Companies offer SubZero to employees as a perk | $500–$2K/mo per company |
| Data insights | Anonymised subscription trends to brands | Partnership revenue |

---

## Cost to run

- Anthropic API: ~$0.02 per AI analysis · ~$0.01 per cancel letter
- Vercel: Free tier handles first 100K page views
- Basiq API: Free up to 100 users, then $0.30/user/month
- **Gross margin at scale: ~90%**

---

Built with ❤️ and Claude AI
