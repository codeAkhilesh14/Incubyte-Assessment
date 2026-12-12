<div align="center">

<img src="frontend/public/favicon.svg" width="72" alt="Ticketly logo" />

# Ticketly

### Event ticket booking, built test-first.

Browse upcoming concerts, conferences, sports and theatre, book seats in a couple of clicks, and manage everything from one clean black & grey interface.

<br />

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white)
<br />
![Node](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

![Tests](https://img.shields.io/badge/tests-65_passing-22c55e?style=flat-square)
![Coverage](https://img.shields.io/badge/coverage-97%25-22c55e?style=flat-square)
![TDD](https://img.shields.io/badge/workflow-red→green→refactor-111111?style=flat-square)
![AI assisted](https://img.shields.io/badge/AI_assisted-Claude_Code-d97757?style=flat-square)
![Vercel](https://img.shields.io/badge/deployed_on-Vercel-000000?style=flat-square&logo=vercel)

### [🌐 Live demo → ticketly-taupe.vercel.app](https://ticketly-taupe.vercel.app)

<br />

<img src="docs/screenshots/home-dark.png" alt="Ticketly dashboard" width="100%" />

</div>

<br />

## 🌍 Live demo

| | URL |
|---|---|
| 🌐 **App** | **https://ticketly-taupe.vercel.app** |
| ⚙️ **API** | https://ticketly-api-ochre.vercel.app/api/health |
| 👤 **Demo admin** | `admin@ticketly.com` / `admin123` |

> Sign up with any email to try it as a normal user, or log in as the demo admin to create, edit and delete events and add seats. Both apps run on Vercel (the Express API as a serverless function) against MongoDB Atlas.

## 📑 Contents

- [Live demo](#-live-demo)
- [Highlights](#-highlights)
- [Architecture](#-architecture)
- [Screenshots](#-screenshots)
- [Getting started](#-getting-started)
- [API reference](#-api-reference)
- [Testing](#-testing)
- [Project structure](#-project-structure)
- [My AI Usage](#-my-ai-usage)
- [Roadmap](#-roadmap)

---

## ✨ Highlights

<table>
<tr>
<td width="50%" valign="top">

### 🎟️ For users
- Sign up / sign in with **JWT** auth
- Live **search** by name or venue, **category chips**, **date & price** range filters (debounced + abortable)
- **Book** with a quantity picker and live total
- Book button **auto-disables** when sold out or started
- **My Bookings** with status, totals and one-click cancel
- **Light / dark** theme, fully responsive

</td>
<td width="50%" valign="top">

### 🛠️ For admins
- Create, edit and delete events from the dashboard
- **Add seats** to any event
- Unique **event codes** enforced at the DB level
- Admins are seeded, never self-registered: a `role` sent to `/register` is stripped

</td>
</tr>
<tr>
<td colspan="2">

### 🔒 Rules the API guarantees
| Rule | How |
|---|---|
| **No overselling**, even under concurrent requests | Seat check + decrement is **one atomic `findOneAndUpdate`** |
| Tickets are a whole number, `1 ≤ n ≤ seats` | Zod validation → `400`, seats untouched |
| No booking past / started events | Date guard in the same atomic query |
| Price is locked at booking time | `totalPrice` snapshot stored on the booking |
| Only the owner cancels, only once, only before start | Ownership `403` + conditional status flip, so seats return **exactly once** |
| Unique event code | Unique index → `409 Event code already exists` |

</td>
</tr>
</table>

---

## 🏗️ Architecture

### System overview

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser · React SPA"]
        direction TB
        UI["Pages & Components<br/><sub>Tailwind v4 · light/dark</sub>"]
        Hooks["Custom hooks<br/><sub>useEvents · useSubmit · useTheme</sub>"]
        Store[("Redux store<br/><sub>session → localStorage</sub>")]
        Axios["Axios instance<br/><sub>Bearer token interceptor</sub>"]
        UI --> Hooks --> Axios
        UI <--> Store
        Axios -. reads token .-> Store
    end

    subgraph Server["⚙️ Node.js · Express 5 API"]
        direction TB
        Routes["Routes<br/><sub>/auth · /events · /bookings</sub>"]
        MW["Middleware<br/><sub>isAuth · isAdmin · validate (Zod)</sub>"]
        Ctrl["Controllers<br/><sub>thin HTTP layer</sub>"]
        Svc["Services<br/><sub>business rules</sub>"]
        Models["Mongoose models<br/><sub>User · Event · Booking</sub>"]
        Err["errorHandler<br/><sub>AppError · Zod · 11000 · CastError</sub>"]
        Routes --> MW --> Ctrl --> Svc --> Models
        Ctrl -. throws .-> Err
    end

    DB[("🍃 MongoDB Atlas")]

    Axios == "HTTPS + JSON<br/>Authorization: Bearer JWT" ==> Routes
    Models <==> DB

    classDef client fill:#171717,stroke:#525252,color:#fafafa
    classDef server fill:#0a0a0a,stroke:#737373,color:#fafafa
    classDef db fill:#14532d,stroke:#22c55e,color:#fafafa
    class UI,Hooks,Store,Axios client
    class Routes,MW,Ctrl,Svc,Models,Err server
    class DB db
```

### Request lifecycle

```mermaid
flowchart LR
    A([Request]) --> B{isAuth}
    B -- no / bad token --> X1([401])
    B -- ok --> C{isAdmin?<br/><sub>admin routes</sub>}
    C -- not admin --> X2([403])
    C -- ok --> D{validate<br/><sub>Zod schema</sub>}
    D -- invalid --> X3([400])
    D -- ok --> E[Controller] --> F[Service] --> G[(MongoDB)]
    F -- AppError --> H[errorHandler] --> X4(["4xx { message }"])
    G --> Z([2xx JSON])

    style X1 fill:#7f1d1d,stroke:#ef4444,color:#fff
    style X2 fill:#7f1d1d,stroke:#ef4444,color:#fff
    style X3 fill:#7f1d1d,stroke:#ef4444,color:#fff
    style X4 fill:#7f1d1d,stroke:#ef4444,color:#fff
    style Z fill:#14532d,stroke:#22c55e,color:#fff
```

### Booking flow (concurrency-safe)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant FE as React SPA
    participant API as Express API
    participant DB as MongoDB

    U->>FE: Pick 2 tickets → Confirm
    FE->>API: POST /api/events/:id/book { tickets: 2 }
    API->>API: isAuth ✓ · Zod: integer ≥ 1 ✓
    API->>DB: findOneAndUpdate({ _id, date > now, seats ≥ 2 }, { $inc: { seats: -2 } })
    alt matched (atomic)
        DB-->>API: updated event
        API->>DB: Booking.create({ user, event, tickets, totalPrice: price × 2 })
        API-->>FE: 201 booking
        FE-->>U: ✅ "Booked 2 tickets" · seats updated in place
    else no match
        API->>DB: findById(id) to explain why
        API-->>FE: 404 not found · 400 started · 400 "Only N seats available" / sold out
        FE-->>U: ⚠️ toast with the reason
    end
```

### Data model

```mermaid
erDiagram
    USER ||--o{ BOOKING : makes
    EVENT ||--o{ BOOKING : "is booked in"

    USER {
        ObjectId _id
        string name
        string email UK "lowercase"
        string password "bcrypt, select:false"
        enum role "user | admin"
    }
    EVENT {
        ObjectId _id
        string code UK "uppercase"
        string name
        string venue
        enum category "concert | conference | sports | theatre | comedy | festival"
        date date "indexed"
        number price
        number seats
    }
    BOOKING {
        ObjectId _id
        ObjectId user FK
        ObjectId event FK
        number tickets
        number totalPrice "price snapshot"
        enum status "confirmed | cancelled"
        date createdAt "booking time"
    }
```

---

## 📸 Screenshots

<table>
<tr>
<td><img src="docs/screenshots/login-dark.png" alt="Sign in" /><p align="center"><sub><b>Sign in</b></sub></p></td>
<td><img src="docs/screenshots/signup-dark.png" alt="Sign up" /><p align="center"><sub><b>Sign up</b></sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/home-light.png" alt="Light mode" /><p align="center"><sub><b>Events · light mode</b></sub></p></td>
<td><img src="docs/screenshots/book-modal.png" alt="Booking" /><p align="center"><sub><b>Booking with live total</b></sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/bookings-light.png" alt="My bookings" /><p align="center"><sub><b>My bookings</b></sub></p></td>
<td><img src="docs/screenshots/admin-new-event.png" alt="Admin new event" /><p align="center"><sub><b>Admin · create event</b></sub></p></td>
</tr>
</table>

<p align="center">
  <img src="docs/screenshots/admin-dark.png" width="68%" alt="Admin dashboard" />
  &nbsp;
  <img src="docs/screenshots/mobile-dark.png" width="22%" alt="Mobile" />
  <br /><sub><b>Admin dashboard · mobile</b></sub>
</p>

---

## 🚀 Getting started

> **Prerequisites:** Node.js 20+ and a MongoDB connection string (Atlas or local)

```bash
git clone https://github.com/codeAkhilesh14/Incubyte-Assessment.git
cd Incubyte-Assessment
```

<table>
<tr>
<th>⚙️ Backend · <code>:8000</code></th>
<th>🖥️ Frontend · <code>:5173</code></th>
</tr>
<tr>
<td valign="top">

```bash
cd backend
npm install
cp .env.example .env
# fill MONGODB_URL & JWT_SECRET
npm run seed   # admin + demo events
npm run dev
```

</td>
<td valign="top">

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL=http://localhost:8000/api
npm run dev
```

</td>
</tr>
</table>

Open **http://localhost:5173** and sign in as the demo admin: `admin@ticketly.com` / `admin123`, or create a normal account.

<details>
<summary><b>🔧 Environment variables</b></summary>

<br />

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | API port (default `8000`) |
| `MONGODB_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign tokens |
| `CLIENT_URL` | Allowed CORS origin (default `http://localhost:5173`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin account created by `npm run seed` |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API (default `http://localhost:8000/api`) |

</details>

<details>
<summary><b>📦 Production build</b></summary>

<br />

```bash
cd backend  && npm run build && npm start   # compiled to dist/
cd frontend && npm run build                # static files in dist/
```

</details>

---

## 📡 API reference

All routes except auth require `Authorization: Bearer <token>`. Errors are always `{ "message": "..." }`.

| | Method | Endpoint | Access | Body / query |
|---|---|---|---|---|
| 🔐 | `POST` | `/api/auth/register` | public | `{ name, email, password }` → `{ token, user }` |
| 🔐 | `POST` | `/api/auth/login` | public | `{ email, password }` → `{ token, user }` |
| 🎫 | `GET` | `/api/events` | user | Upcoming events, soonest first |
| 🔎 | `GET` | `/api/events/search` | user | `?name &venue &category &from &to &minPrice &maxPrice` |
| ➕ | `POST` | `/api/events` | admin | `{ code, name, venue, category, date, price, seats }` |
| ✏️ | `PUT` | `/api/events/:id` | admin | Any subset of the fields above |
| 🗑️ | `DELETE` | `/api/events/:id` | admin | |
| 💺 | `POST` | `/api/events/:id/add-seats` | admin | `{ seats: 50 }` |
| 🛒 | `POST` | `/api/events/:id/book` | user | `{ tickets: 2 }` |
| 📋 | `GET` | `/api/bookings/me` | user | Own bookings + event details, newest first |
| ❌ | `POST` | `/api/bookings/:id/cancel` | owner | |

<details>
<summary><b>Status codes</b></summary>

<br />

| Code | When |
|---|---|
| `200` / `201` | Success / created |
| `400` | Validation failed, event started, not enough seats, already cancelled, malformed id |
| `401` | Missing, invalid or expired token · wrong credentials |
| `403` | Not an admin · not your booking |
| `404` | Event / booking not found |
| `409` | Duplicate email or event code |

</details>

---

## 🧪 Testing

```bash
cd backend
npm test                # run the suite
npm run test:coverage   # with coverage
```

The suite boots a **real MongoDB in memory** (`mongodb-memory-server`), so unique indexes and atomic updates are exercised for real, with a clean database every run. The app itself always uses the MongoDB URL in `.env`.

```
 ✓ tests/auth.test.ts        (9)
 ✓ tests/events.test.ts      (24)
 ✓ tests/search.test.ts      (10)
 ✓ tests/booking.test.ts     (13)
 ✓ tests/myBookings.test.ts  (9)

 Test Files  5 passed (5)
      Tests  65 passed (65)

 File        | % Stmts | % Branch | % Funcs | % Lines
 All files   |   97.02 |    91.66 |    97.5 |    96.5
```

📄 Full output: [`docs/test-report.txt`](docs/test-report.txt)

### TDD workflow

Every backend feature went **red → green → refactor**, and the git history shows it:

```mermaid
gitGraph
    commit id: "chore: scaffold"
    commit id: "test: auth 🔴" type: REVERSE
    commit id: "feat: auth 🟢" type: HIGHLIGHT
    commit id: "test: events 🔴" type: REVERSE
    commit id: "feat: events 🟢" type: HIGHLIGHT
    commit id: "test: search 🔴" type: REVERSE
    commit id: "feat: search 🟢" type: HIGHLIGHT
    commit id: "refactor: zod errors 🔵"
    commit id: "test: booking 🔴" type: REVERSE
    commit id: "feat: booking 🟢" type: HIGHLIGHT
    commit id: "test: cancel 🔴" type: REVERSE
    commit id: "feat: cancel 🟢" type: HIGHLIGHT
    commit id: "refactor 🔵"
    commit id: "feat: frontend"
```

<details>
<summary><b>What's covered</b></summary>

<br />

- **Auth:** register / login, password never returned, role escalation blocked, duplicate email, input validation, bad credentials
- **Guards:** missing / tampered token, admin-only routes
- **Events:** CRUD, unique code on create *and* update, validation, upcoming-only ordering, add seats
- **Search:** name, venue, category, date range, price range, combined filters, regex-injection safety, bad params
- **Booking:** seat decrement, total price, invalid ticket counts, sold out, started events, **12 parallel requests for 5 seats → exactly 5 succeed**
- **Cancellation:** owner only, not twice, not after start, seats returned, price snapshot kept, **parallel cancels return seats once**

</details>

---

## 🗂️ Project structure

```
📦 Incubyte-Assessment
├── ⚙️ backend
│   ├── src
│   │   ├── config/         # connectDB, JWT helpers
│   │   ├── controllers/    # thin HTTP handlers
│   │   ├── services/       # business rules (events, bookings)
│   │   ├── middleware/     # isAuth · isAdmin · validate · errorHandler
│   │   ├── model/          # User · Event · Booking
│   │   ├── route/          # express routers
│   │   ├── validators/     # zod schemas
│   │   ├── scripts/seed.ts # admin + demo events
│   │   ├── app.ts          # express app (used by tests)
│   │   └── index.ts        # server entry
│   └── tests/              # 65 API tests
├── 🖥️ frontend
│   └── src
│       ├── components/     # Nav, ProfileMenu, EventCard, Filters, modals…
│       ├── customHooks/    # useEvents · useSubmit · useTheme
│       ├── data/           # categories, default filters
│       ├── pages/          # Login · SignUp · Home · MyBookings
│       ├── redux/          # store + userSlice
│       ├── utils/          # axios instance, formatters
│       └── types/
├── 📄 docs/                # screenshots, test report
└── 💬 prompts/             # AI chat history
```

### Design decisions

| Decision | Why |
|---|---|
| **Controller → Service → Model** layering | Controllers stay a few lines each; rules live in one testable place |
| **Express 5** | Async errors reach the error handler without try/catch boilerplate |
| **Zod at the edge** | One schema validates, strips unknown fields and gives clear messages |
| **Role inside the JWT** | Guards need no DB lookup per request |
| **Atomic Mongo updates** instead of read-then-write | Correct under concurrency without needing transactions |
| **Lazy-loaded pages, memoised cards, debounced + abortable search** | Fast first paint, no wasted renders or requests |

---

## 🤖 My AI Usage

### Tools used
- **Claude Code** (Anthropic, model Claude Opus 5.5), used inside VS Code as a coding agent

### How I used it
- **Planning:** I gave Claude the kata brief, my preferred stack (MongoDB, Express, TypeScript ESM, React + Tailwind), and snippets from an earlier project of mine so the folder structure and naming would match how I usually write code (`config/`, `controllers/`, `route/`, `model/`, `customHooks/`, `redux/`).
- **TDD on the backend:** For each feature, Claude wrote the failing Vitest/Supertest specs first. I ran them to confirm red and committed, then it implemented the feature until green, followed by refactor commits. The commit history shows each step.
- **Implementation:** Claude generated most of the backend (models, services, validators, middleware) and the React frontend (pages, components, hooks, Tailwind styling for light/dark mode).
- **Verification:** Claude ran the test suite, `tsc`, the linter and production builds after each step. It also drove the running app in a headless browser to check the full flow (sign up → book → cancel → admin) and captured the screenshots in this README.
- **Docs:** This README (including the diagrams) and the seed data were drafted with Claude.

Every commit where AI was used has a `Co-Authored-By` trailer. The complete, unedited chat history is in [`prompts/`](prompts/).

### Reflection
_To fill in: your own reflection, in your own words._

---

## 🧭 Roadmap

- [ ] MongoDB transactions (replica set) instead of the compensating seat restore
- [ ] Refresh tokens / httpOnly cookie sessions
- [ ] Pagination for large event lists
- [ ] Frontend component tests (React Testing Library)
- [x] Deploy on Vercel (frontend + Express API as a serverless function) with a live demo link

<div align="center">
<br />
<sub>Built with ☕, TypeScript and a lot of failing tests first.</sub>
</div>
