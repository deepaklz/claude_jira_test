# Epic Tracker — NowPurchase

Real-time EPIC project tracker connected to Jira (`nowpurchase.atlassian.net`). Shows board-by-board card status, accountability, fulfillment validation, and deal metadata.

---

## Tech stack
- **React 18** + Vite
- **date-fns** for date calculations
- **Jira REST API v3** via Atlassian OAuth token
- **Vercel** for hosting (staging + production)
- **GitHub Actions** for CI/CD

---

## Local setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_ORG/epic-tracker.git
cd epic-tracker
npm install
```

### 2. Create your local env file
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_JIRA_API_TOKEN=your_token_here
VITE_JIRA_EMAIL=your_email@nowpurchase.com
```

**Get your API token:** https://id.atlassian.com/manage-profile/security/api-tokens

### 3. Run locally
```bash
npm run dev
# Opens at http://localhost:3000
```

---

## Git branching strategy

```
main          →  Production (https://epic-tracker.vercel.app)
develop       →  Staging    (https://epic-tracker-staging.vercel.app)
feature/*     →  Local dev, PR into develop
```

### Workflow
```bash
# Start a new feature
git checkout develop
git pull
git checkout -b feature/my-change

# Work, commit, push
git add .
git commit -m "feat: describe change"
git push origin feature/my-change

# Open PR into develop → auto-deploys to STAGING
# Review on staging, then PR develop → main → auto-deploys to PRODUCTION
```

---

## Deploy to Vercel

### First-time setup
```bash
npm i -g vercel
vercel login
vercel link   # link to your Vercel project
```

### Set secrets in Vercel dashboard
Go to **Project Settings → Environment Variables** and add:
| Name | Value | Environments |
|------|-------|-------------|
| `VITE_JIRA_CLOUD_ID` | `ddbcb327-7403-4592-89c6-f8b871c38bb9` | All |
| `VITE_JIRA_BASE_URL` | `https://nowpurchase.atlassian.net` | All |
| `VITE_JIRA_API_TOKEN` | your token | All |
| `VITE_JIRA_EMAIL` | your email | All |
| `VITE_ENV` | `staging` / `production` | Per environment |

### GitHub Actions secrets
Go to **GitHub → Settings → Secrets → Actions** and add:
- `VERCEL_TOKEN` — from https://vercel.com/account/tokens
- `VERCEL_ORG_ID` — from `.vercel/project.json` after `vercel link`
- `VERCEL_PROJECT_ID` — same file
- `JIRA_CLOUD_ID`, `JIRA_BASE_URL`, `JIRA_API_TOKEN`, `JIRA_EMAIL`

---

## Environments

| Environment | Branch | URL | Purpose |
|-------------|--------|-----|---------|
| Local | any | localhost:3000 | Development |
| Staging | `develop` | epic-tracker-staging.vercel.app | Test before prod |
| Production | `main` | epic-tracker.vercel.app | Live |

The env pill in the sidebar shows which environment you're in.

---

## Fulfillment card detection

The app looks for these patterns in EPIC child card names:
- **Hardware**: cards matching `/hardware|dispatch|instrument|sensor|device|shipment/i`
- **Customer email**: cards matching `/customer email|email.*complete|development complete|go.?live|notification/i`

If no matching card is found, a red "Missing" tile appears in the Fulfillment section.

---

## Deal metadata

Deal name, full customer name, and amount are stored in browser `localStorage` keyed by EPIC ID. This is intentionally separate from Jira — it's for commercial context that isn't always in the ticket. Data persists per browser.

---

## Project structure

```
epic-tracker/
├── .github/workflows/deploy.yml   # CI/CD pipeline
├── src/
│   ├── lib/jira.js                # Jira API client
│   ├── hooks/useDealMeta.js       # localStorage deal metadata
│   ├── components/
│   │   ├── EpicDashboard.jsx      # Main dashboard view
│   │   ├── BoardSection.jsx       # Per-board card grid
│   │   ├── FulfillmentSection.jsx # HW + email validation
│   │   └── DealMetaTable.jsx      # Editable deal metadata
│   ├── App.jsx                    # Shell + EPIC sidebar menu
│   └── App.css                    # All styles
├── .env.example                   # Template for local env
├── .env.staging                   # Staging env vars
├── .env.production                # Production env vars
├── vercel.json                    # Vercel config
└── vite.config.js                 # Vite + proxy config
```
