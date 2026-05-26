# ClimateCheck Frontend

React/TypeScript portfolio climate screening UI.

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite 5
- **Styling:** Tailwind CSS + CSS variables
- **Routing:** React Router v6
- **Data:** React Query (TanStack)
- **Charts:** Recharts
- **CSV:** PapaParse

## Quick Start

```bash
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`. API must be running on `http://localhost:8000`.

## Pages

| Route | Page |
|-------|------|
| `/` | Dashboard (landing + thermometer) |
| `/screen` | Portfolio screening tool |
| `/bonds` | Green bond directory |
| `/portfolios` | Saved portfolios |
| `/disclaimer` | Methodology & legal disclaimer |

## Deployment

Deploy to Vercel. Set `VITE_API_BASE_URL` to your Railway backend URL.

```bash
npm run build
```

## Color Themes

Built-in themes: Stone (neutral), Snow (light), Forest (green). Toggle via the theme selector (coming soon).
