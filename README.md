<div align="center">

<h1>Travel Planner AI</h1>

<p><b>Plan trips with AI-generated itineraries, interactive maps, live weather and a built-in expense tracker.</b></p>

<p>
  <img src="https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/OpenAI-412991?style=flat-square&logo=openai&logoColor=white" alt="OpenAI" />
</p>

<p>
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech Stack</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#deployment">Deployment</a>
</p>

<!-- Add when deployed: <a href="https://your-live-demo-link"><b>🔗 Live Demo</b></a> -->

</div>

---

## Overview

Travel Planner AI turns a destination, travel dates and a few preferences into a complete trip plan: a day-by-day itinerary (morning, afternoon and evening), top places to visit, local food recommendations, a packing checklist and the best time to visit.

Plans can be edited by hand, shared with other users, published to a community feed and tracked with a per-trip expense tracker. AI output is combined with verified attraction data and a fallback plan, so a failed AI call never leaves the user with an empty trip.

---

## Features

**Trip planning**
- Generate a full plan with AI from destination, dates, activity preferences and travel companion
- Create a manual (empty) plan and build it yourself
- Day-by-day itinerary split into morning, afternoon and evening, with add and delete day
- About the place, best time to visit, adventure activities, local cuisine and packing checklist
- Add extra places through Google Places autocomplete
- Cover image for each destination from Unsplash

**Maps and weather**
- Interactive Google Maps view with place markers
- Live weather for the destination from OpenWeatherMap

**Expense tracker**
- Log expenses by category (food, commute, shopping, gifts, accommodation, others)
- Sortable, filterable table with bulk delete
- Summary cards for total spent, highest single expense and top category
- Per-plan currency selection

**Sharing and community**
- Share plans with other users; shared plans appear on their dashboard
- Publish a plan to the community feed (publishing is validated: a plan needs a destination and attractions)
- Browse community plans and filter by travel companion
- Optional email invites through Resend

**Account and experience**
- Email/password and Google sign-in, plus forgot and reset password (Supabase Auth)
- Route protection through Next.js middleware
- Dashboard with search, light and dark theme, responsive layout and an in-app feedback form

**Reliability**
- If AI generation fails or returns empty sections, the plan is filled from fallback data
- Incomplete plans are automatically repaired when opened

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Framework** | Next.js 14 (App Router), React 18, TypeScript |
| **UI** | Tailwind CSS, shadcn/ui, Radix UI, Framer Motion, Lucide icons |
| **Forms and tables** | React Hook Form, Zod, TanStack Table |
| **Authentication** | Supabase Auth (`@supabase/ssr`), Google OAuth |
| **Database** | MongoDB Atlas with Mongoose |
| **AI** | OpenAI API (function calling) |
| **Maps and places** | Google Maps JavaScript API, Places API (New), `@vis.gl/react-google-maps` |
| **External APIs** | OpenWeatherMap, Unsplash |
| **Email** | Resend, React Email (optional) |
| **Analytics** | Vercel Analytics |

---

## Architecture

```mermaid
flowchart LR
    U[User] --> FE[Next.js App Router UI]
    FE -->|session| SB[(Supabase Auth)]
    FE --> API[Next.js API routes]
    FE --> GM[Google Maps and Places]
    API -->|Mongoose| DB[(MongoDB Atlas)]
    API -->|function calling| AI[OpenAI]
    API --> UN[Unsplash]
    API --> OW[OpenWeatherMap]
    API -.->|optional| RS[Resend email]
```

### AI plan generation flow

```mermaid
sequenceDiagram
    participant C as Client
    participant G as Generate API
    participant O as OpenAI
    participant U as Unsplash
    participant D as MongoDB
    C->>G: planId
    G->>D: load plan and check owner
    par Batch 1
        G->>O: about the place, best time
    and Batch 2
        G->>O: activities, cuisine, packing list
    and Batch 3
        G->>O: itinerary and top places
    end
    G->>U: cover image
    G->>D: save content and mark sections ready
    G-->>C: updated plan
```

1. The API verifies the Supabase session and that the user owns the plan.
2. The trip length is calculated from the selected dates.
3. Fallback plan data and a verified attractions list are prepared.
4. Three OpenAI requests run in parallel with `Promise.allSettled`. The itinerary request is grounded with the verified attractions.
5. Each response is parsed. If a batch fails or comes back empty, fallback data is used for that part.
6. A cover image is fetched from Unsplash and everything is saved to MongoDB.

---

## Project Structure

```text
├── app/
│   ├── (home)/                 # Landing page
│   ├── api/                    # Route handlers: plans, expenses, feedback, weather
│   ├── auth/                   # Callback, forgot and reset password pages
│   ├── community-plans/        # Public community feed
│   ├── dashboard/              # User's plans
│   └── plans/[planId]/         # Private plan, expense tracker, settings and public plan views
├── components/
│   ├── plan/ sections/         # Plan page and itinerary sections
│   ├── expenseTracker/         # Expense table, metrics and form
│   ├── settings/               # Currency, collaborators, invites, danger zone
│   ├── home/ dashboard/        # Landing and dashboard UI
│   └── ui/ magicui/            # shadcn/ui and animation components
├── contexts/                   # Auth, theme and Google Maps providers
├── hooks/                      # Custom React hooks
├── lib/
│   ├── db/                     # Mongoose connection and models (Plan, Expense, Feedback)
│   ├── openai/                 # AI batches, schemas and fallback plan
│   ├── places/                 # Verified places data
│   ├── supabase/               # Browser and server clients
│   └── actions/                # Server actions
└── middleware.ts               # Auth-based route protection
```

---

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- A MongoDB database (MongoDB Atlas free tier works)
- A Supabase project
- API keys for OpenAI, Google Maps, Unsplash and OpenWeatherMap

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/manishankar9in/AI-Travel-Planner.git
cd AI-Travel-Planner

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.sample .env.local

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Fill these in `.env.local`:

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon or publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase key (never expose to the browser) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `OPENAI_API_KEY` | Yes | AI itinerary generation |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Yes | Maps and places autocomplete |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Yes | Map ID for advanced markers (`DEMO_MAP_ID` works for development) |
| `UNSPLASH_ACCESS_KEY` | Yes | Destination cover images |
| `OPEN_WEATHER_MAP_API_KEY` | Yes | Weather forecasts |
| `RESEND_API_KEY` | No | Email invites |

### Supabase setup

1. Enable **Email** sign-in in Authentication settings.
2. To use Google sign-in, enable the **Google** provider.
3. Add `http://localhost:3000/auth/callback` to the allowed redirect URLs. Add your production URL the same way when you deploy.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

---

## API Reference

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/plans` | List plans you own or that were shared with you | Signed in |
| `POST` | `/api/plans` | Create a new plan (manual or AI) | Signed in |
| `GET` | `/api/plans/[id]` | Get a plan; incomplete plans are repaired | Owner, shared user, or public plan |
| `PATCH` | `/api/plans/[id]` | Update fields, add a place, add or delete an itinerary day, publish | Owner or shared user |
| `DELETE` | `/api/plans/[id]` | Delete a plan and its expenses | Owner |
| `POST` | `/api/plans/generate` | Generate plan content with AI | Owner |
| `GET` | `/api/plans/public` | List published plans (`companion`, `limit` filters) | Public |
| `GET` | `/api/expenses?planId=` | List expenses for a plan | Owner or shared user |
| `POST` | `/api/expenses` | Add an expense | Owner or shared user |
| `DELETE` | `/api/expenses?id=` | Delete an expense | Signed in |
| `POST` | `/api/feedback` | Submit feedback | Public |
| `GET` | `/api/weather` | Weather by `lat` and `lon`, or `placeName` | Public |

### Data models (MongoDB)

- **Plan**: destination, dates, companion, activity preferences, about the place, best time to visit, activities, cuisine, packing checklist, top places, itinerary, cover image, AI generation state, `isPublished`, `sharedWith`
- **Expense**: plan, user, category, amount, currency, description, date
- **Feedback**: user, label, message

---

## Screenshots

<!-- Add screenshots to a docs/screenshots folder, then uncomment and edit this table.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" alt="Home" /><br/><sub>Landing page</sub></td>
    <td align="center"><img src="docs/screenshots/dashboard.png" alt="Dashboard" /><br/><sub>Dashboard</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/itinerary.png" alt="Itinerary" /><br/><sub>AI itinerary</sub></td>
    <td align="center"><img src="docs/screenshots/expenses.png" alt="Expense tracker" /><br/><sub>Expense tracker</sub></td>
  </tr>
</table>
-->

---

## Deployment

The app is built for [Vercel](https://vercel.com):

1. Push the repository to GitHub and import it in Vercel.
2. Add every variable from the table above in **Project Settings → Environment Variables**.
3. In Supabase, add your production URL and `/auth/callback` to the redirect URLs.
4. In MongoDB Atlas, allow Vercel's network access (or `0.0.0.0/0` for a hobby project).
5. Deploy.

<!-- Add after deploying: **Live demo:** https://your-app.vercel.app -->

---

<!-- Add this section if the project builds on an open-source template or tutorial:
## Acknowledgements
This project started from <name and link> and was extended with <what you changed>.
-->

## Author

**Yellumgudla Mani Shankar**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mani-shankar-yellumgudla-a773622a5)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/manishankar9in)
[![Email](https://img.shields.io/badge/Email-D14836?style=flat-square&logo=gmail&logoColor=white)](mailto:manishankar9in@gmail.com)
