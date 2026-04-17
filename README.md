# Theme Park Sim (Base)

Mobile-first **Theme Park Sim** web app: neon grid park builder with swipe-to-pan controls, local level progression, daily **check-in** on Base mainnet, and **ERC-8021** builder attribution via `ox`.

**Production:** [theme-park-sim.vercel.app](https://theme-park-sim.vercel.app)

## Repo layout

- **`web/`** — Next.js App Router (deploy this folder to Vercel; **Root Directory = `web`**).
- **`contracts/`** — Foundry `CheckIn` contract.

## Quick start

### Web

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS` after deploying the contract. Optional: `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` for WalletConnect.

### Contract

```bash
cd contracts
forge test
# Deploy to Base mainnet, then set the address in Vercel / .env.local
```

## Environment variables

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL |
| `NEXT_PUBLIC_CHAIN_ID` | `8453` for Base mainnet |
| `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS` | Deployed `CheckIn` proxy |
| `NEXT_PUBLIC_BASE_APP_ID` | From [base.dev](https://www.base.dev) — also emitted as `<meta name="base:app_id" />` |
| `NEXT_PUBLIC_BUILDER_CODE` | Builder code (`bc_…`) for `ox` `Attribution.toDataSuffix` |
| `NEXT_PUBLIC_BUILDER_CODE_SUFFIX` | Optional raw `0x…` suffix (overrides generation) |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Optional WalletConnect |

## App assets (Base.dev)

- **`web/public/app-icon.jpg`** — 1:1, max 1024×1024, max 1MB.
- **`web/public/app-thumbnail.jpg`** — 1.91:1, max 1MB.

Verify sizes:

```bash
sips -g pixelWidth -g pixelHeight web/public/app-icon.jpg
ls -lh web/public/app-icon.jpg web/public/app-thumbnail.jpg
```

## Standard web app (Base App)

This app uses **wagmi + viem** only (no Farcaster mini-app SDK). See [Migrate to a Standard Web App](https://docs.base.org/apps/quickstart/migrate-to-standard-web-app).

## Builder codes

On-chain check-in transactions append an ERC-8021 **data suffix** from `ox` for attribution. See [Builder Codes](https://docs.base.org/base-chain/builder-codes/builder-codes).
