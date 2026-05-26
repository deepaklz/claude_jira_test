#!/bin/bash
# Run this once after cloning/creating the project to set up git

set -e

echo "Setting up git..."
git init
git checkout -b main
git add .
git commit -m "feat: initial epic tracker setup"

echo ""
echo "Creating develop branch..."
git checkout -b develop

echo ""
echo "Done! Next steps:"
echo ""
echo "1. Create a GitHub repo at https://github.com/new"
echo "   Name: epic-tracker"
echo ""
echo "2. Push both branches:"
echo "   git remote add origin https://github.com/YOUR_ORG/epic-tracker.git"
echo "   git push -u origin main"
echo "   git push -u origin develop"
echo ""
echo "3. Install Vercel CLI and link project:"
echo "   npm i -g vercel"
echo "   vercel login"
echo "   vercel link"
echo ""
echo "4. Add secrets to GitHub:"
echo "   VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID"
echo "   JIRA_CLOUD_ID, JIRA_BASE_URL, JIRA_API_TOKEN, JIRA_EMAIL"
echo ""
echo "5. Run locally:"
echo "   cp .env.example .env.local"
echo "   # Fill in VITE_JIRA_API_TOKEN and VITE_JIRA_EMAIL"
echo "   npm install"
echo "   npm run dev"
