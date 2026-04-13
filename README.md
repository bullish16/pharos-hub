# Pharos Atlantic Testnet - Rank Checker

Check your ranking, points, level, and task completion on the Pharos Atlantic Testnet.

## Features

- 🔗 **Wallet Connect** — Connect MetaMask/OKX/any EVM wallet
- 🏆 **Rank & Points** — See your global ranking and total points
- 📊 **Level Progress** — Visual progress bar (Lv.1 → Lv.6)
- 📋 **Task Tracker** — View completed and pending tasks
- 👥 **Invitees** — Track your referral count
- 🔗 **Explorer Link** — Quick link to Pharos Atlantic explorer

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/pharos-rank-checker)

### Manual Deploy

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repo
4. Click **Deploy** — no env vars needed!

### Or via CLI

```bash
npm i -g vercel
vercel
```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **ethers.js v6**

## How It Works

1. User connects wallet (auto-switches to Pharos Atlantic network)
2. Signs a message to authenticate with Pharos API
3. JWT token is used to fetch profile, tasks, and ranking data
4. API routes proxy requests to `api.pharosnetwork.xyz` (handles CORS/Referer)

## API Endpoints Used

| Endpoint | Description |
|----------|-------------|
| `/sign/in` | Wallet signature login |
| `/user/profile` | Profile, rank, points |
| `/user/tasks` | Task completion status |
| `/user/invitees` | Referral tracking |
| `/info/progress` | Level thresholds |
