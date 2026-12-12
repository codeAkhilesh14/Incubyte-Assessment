# Ticketly – Event Ticket Booking System

A full-stack app for browsing upcoming events and booking tickets. Users can sign up, search and filter events, book tickets, and cancel their bookings. Admins can create, edit and delete events and add seats.

Built as a TDD kata. The backend was developed test-first with a red → green → refactor commit history.

| | |
|---|---|
| **Backend** | Node.js, Express 5, TypeScript (ESM), MongoDB + Mongoose, JWT, Zod |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit, React Router |
| **Testing** | Vitest, Supertest, mongodb-memory-server (65 tests, ~97% coverage) |

---

## Screenshots

| Sign in (dark) | Sign up (dark) |
|---|---|
| ![Login](docs/screenshots/login-dark.png) | ![Sign up](docs/screenshots/signup-dark.png) |

| Events dashboard (dark) | Events dashboard (light) |
|---|---|
| ![Home dark](docs/screenshots/home-dark.png) | ![Home light](docs/screenshots/home-light.png) |

| Booking tickets | My bookings |
|---|---|
| ![Book](docs/screenshots/book-modal.png) | ![Bookings](docs/screenshots/bookings-light.png) |

| Admin view | Admin: new event | Mobile |
|---|---|---|
| ![Admin](docs/screenshots/admin-dark.png) | ![New event](docs/screenshots/admin-new-event.png) | ![Mobile](docs/screenshots/mobile-dark.png) |

---

## Features

**Users**
- Register / log in with JWT auth (passwords hashed with bcrypt)
- Browse upcoming events, search by name or venue, filter by category, date range and price range (debounced)
- Book tickets with a quantity picker and live total. The **Book** button is disabled when an event is sold out or has started.
- "My Bookings" page with status, totals, and a **Cancel** button on bookings that can still be cancelled
- Light / dark theme (black & grey), responsive down to mobile

**Admins**
- Create, edit and delete events, and add seats, from the same dashboard

**Business rules enforced by the API**
- Event codes are unique (case-insensitive, stored uppercase). Duplicates return `409`.
- Tickets must be a whole number ≥ 1 and ≤ seats available. Invalid requests return `400` and don't change seats.
- Past or started events can't be booked
- Each booking stores user, event, tickets, total price (price snapshot × tickets), booking time (`createdAt`) and status
- Only the booking owner can cancel (`403` otherwise), only before the event starts, and only once. Cancelling returns the tickets to the event.
- **No overselling under concurrency.** The seat check and decrement are a single atomic `findOneAndUpdate`, and cancellation flips status with a conditional update so seats are never returned twice. Both have tests.

---

## Project structure

```
backend/
  src/
    config/        connectDB, JWT token helpers
    controllers/   thin HTTP handlers (auth, event, booking)
    services/      business logic (events, bookings)
    middleware/    isAuth / isAdmin, zod validate, central errorHandler
    model/         mongoose models (user, event, booking)
    route/         express routers
    validators/    zod request schemas
    scripts/seed.ts  creates the admin + demo events
    app.ts         express app (imported by tests)
    index.ts       starts the server
  tests/           API tests (auth, events, search, booking, my bookings)
frontend/
  src/
    components/    Nav, EventCard, Filters, modals, form fields…
    customHooks/   useEvents (debounced + abortable), useSubmit, useTheme
    data/          categories, default filters
    pages/         Login, SignUp, Home, MyBookings
    redux/         store + userSlice (session persisted to localStorage)
    utils/         axios instance, formatters
    types/
docs/              screenshots, test report
```

---

## Running locally

**Prerequisites:** Node.js 20+ and a MongoDB connection string (Atlas or local).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URL and JWT_SECRET
npm run seed              # creates the admin user + 8 demo events (only if none exist)
npm run dev               # http://localhost:8000
```

`.env` variables:

| Variable | Description |
|---|---|
| `PORT` | API port (default `8000`) |
| `MONGODB_URL` | MongoDB connection string |
| `JWT_SECRET` | secret used to sign tokens |
| `CLIENT_URL` | allowed CORS origin (default `http://localhost:5173`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | admin account created by `npm run seed` |

> Admins can't be created through `/api/auth/register` (a `role` field in the body is ignored). Use `npm run seed`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8000/api
npm run dev               # http://localhost:5173
```

**Demo admin** (after seeding with the example env): `admin@ticketly.com` / `admin123`

### Production build

```bash
cd backend && npm run build && npm start
cd frontend && npm run build   # static files in frontend/dist
```

---

## API

All routes except auth need `Authorization: Bearer <token>`. Errors are always `{ "message": "..." }`.

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | public | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | public | `{ email, password }` → `{ token, user }` |
| GET | `/api/events` | user | upcoming events, soonest first |
| GET | `/api/events/search` | user | `?name=&venue=&category=&from=&to=&minPrice=&maxPrice=` |
| POST | `/api/events` | admin | `{ code, name, venue, category, date, price, seats }` |
| PUT | `/api/events/:id` | admin | any subset of the fields above |
| DELETE | `/api/events/:id` | admin | |
| POST | `/api/events/:id/add-seats` | admin | `{ seats: 50 }` |
| POST | `/api/events/:id/book` | user | `{ tickets: 2 }` |
| GET | `/api/bookings/me` | user | own bookings with event details, newest first |
| POST | `/api/bookings/:id/cancel` | owner | |

Categories: `concert`, `conference`, `sports`, `theatre`, `comedy`, `festival`.

---

## Tests

```bash
cd backend
npm test                 # run the suite
npm run test:coverage    # with coverage
```

Tests run against a real MongoDB server started in memory by `mongodb-memory-server`. That gives a clean database per run and exercises real unique indexes and atomic updates. The app itself always connects to the MongoDB URL in `.env`.

**Result: 5 files, 65 tests, all passing.** Full output is in [docs/test-report.txt](docs/test-report.txt).

```
 Test Files  5 passed (5)
      Tests  65 passed (65)

File               | % Stmts | % Branch | % Funcs | % Lines
All files          |   97.02 |    91.66 |    97.5 |    96.5
```

What's covered: auth (register/login/validation/role escalation), auth guard, admin-only access, unique event codes, validation, upcoming ordering, all search filters (including regex-injection safety), booking rules, price snapshot, cancellation rules, and concurrent booking/cancel races.

---

## My AI Usage

### Tools used
- **Claude Code** (Anthropic, model Claude Opus 5.5), used inside VS Code as a coding agent

### How I used it
- **Planning:** I gave Claude the kata brief, my preferred stack (MongoDB, Express, TypeScript ESM, React + Tailwind), and snippets from an earlier project of mine so the folder structure and naming would match how I usually write code (`config/`, `controllers/`, `route/`, `model/`, `customHooks/`, `redux/`).
- **TDD on the backend:** For each feature, Claude wrote the failing Vitest/Supertest specs first. I ran them to confirm red and committed, then it implemented the feature until green, followed by refactor commits. The commit history shows each step.
- **Implementation:** Claude generated most of the backend (models, services, validators, middleware) and the React frontend (pages, components, hooks, Tailwind styling for light/dark mode).
- **Verification:** Claude ran the test suite, `tsc`, the linter and production builds after each step. It also drove the running app in a headless browser to check the full flow (sign up → book → cancel → admin) and captured the screenshots in this README.
- **Docs:** This README and the seed data were drafted with Claude.

Every commit where AI was used has a `Co-Authored-By` trailer. The complete, unedited chat history is in [`prompts/`](prompts/).

### Reflection
_To fill in: your own reflection, in your own words._

---

## Notes / possible improvements
- Use MongoDB transactions (needs a replica set) instead of the compensating seat restore when saving a booking fails
- Refresh tokens / httpOnly cookie sessions
- Pagination for large event lists
- Frontend component tests (React Testing Library)
