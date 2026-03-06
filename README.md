# Zero One Moments

A retro-themed Google Photos gallery built with TanStack Start, featuring an admin console for managing albums and featured photos.

## Features

- **Gallery** — masonry grid with configurable columns, lazy-loading blur placeholder
- **Carousel** — embla-carousel with slide/fade/zoom transitions, configurable from the admin
- **Full-screen viewer** — keyboard (←/→/Esc) and swipe navigation
- **Albums** — browsable album list and per-album photo grids
- **Admin console** — Google Photos connection, album manager, featured photo picker, carousel settings
- **Auth** — Better Auth email/password login

## Getting Started

### Prerequisites

- Node.js ≥ 22
- [pnpm](https://pnpm.io) ≥ 10 (`npm install -g pnpm`)

### Installation

```bash
pnpm install
```

### Environment Variables

Copy `.env.example` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `BETTER_AUTH_SECRET` | Random secret for session signing |
| `BETTER_AUTH_URL` | Public URL of the app (e.g. `http://localhost:3000`) |
| `DATABASE_URL` | Path to the SQLite database file (default: `./data/local.db`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | Google OAuth redirect URI |

### Database Setup

Run migrations before starting the app (required on first run):

```bash
pnpm db:migrate
```

Other database commands:

```bash
pnpm db:generate   # Generate a new migration from schema changes
pnpm db:push       # Push schema changes without migrations (dev only)
pnpm db:studio     # Open Drizzle Studio
```

### Development

```bash
pnpm dev
```

### Production Build

```bash
pnpm build
pnpm start
```

## Deployment

See the [Dockerfile](./Dockerfile) and [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) for Docker and GitHub Actions–based deployment.

### Required GitHub Secrets

`DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`

## Styling

This project uses [Tailwind CSS v4](https://tailwindcss.com/) and [Biome](https://biomejs.dev/) for linting and formatting.

```bash
pnpm check     # Lint + format (auto-fix)
pnpm lint      # Lint only
pnpm format    # Format only
```

