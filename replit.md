# EliteMed

Plataforma premium de simulações e mentorias para o Revalida OSCE — ajuda médicos a se prepararem para a prova de revalidação com conteúdo interativo e visual de alto padrão.

## Run & Operate

- `pnpm --filter @workspace/elitemed run dev` — run the frontend (port auto-assigned)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS
- Router: Wouter
- Animations: Framer Motion
- Icons: lucide-react, react-icons
- Theme: Custom ThemeContext (dark/light, .dark class on html)

## Where things live

- `artifacts/elitemed/src/` — all frontend source code
- `artifacts/elitemed/src/context/ThemeContext.tsx` — dark/light theme provider
- `artifacts/elitemed/src/types/index.ts` — TypeScript interfaces
- `artifacts/elitemed/src/components/` — GlassCard, ThemeToggle, Header
- `artifacts/elitemed/src/pages/` — LoginPage, RegisterPage, DashboardPage
- `artifacts/elitemed/src/index.css` — brand tokens and CSS variables

## Architecture decisions

- Phase 1: Frontend-only with mocked typed data (no backend/DB connections yet)
- Dual-Glassmorphism design system: dark (navy #01162B) and light (#F4F7F6) themes
- Theme toggling via ThemeContext manually (not next-themes), injects/removes `.dark` on `<html>`
- Cyan Electric (#00F3E3) as primary accent/button/focus color
- All pages use the same glassmorphism card component (GlassCard)

## Product

- `/` — Login page with aurora background, floating glass card, Google login option
- `/cadastro` — Registration page, two-column desktop layout, avatar upload (simulated)
- `/dashboard` — Dashboard stub with mocked progress/session cards

## Brand

- Name: EliteMed
- Tagline: "Formando médicos de elite"
- Cyan Electric: #00F3E3 | Teal Medical: #00A3A6
- Dark Navy: #01162B–#0A2540 | Ice White: #F4F7F6

## User preferences

- Language: Portuguese (Brazilian)
- Phase 1 is static/mocked — no database or real API connections

## Gotchas

- Do not use next-themes; ThemeContext is custom-implemented
- All data is mocked in Phase 1 — no real API calls
