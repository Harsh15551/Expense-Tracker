# Expense Tracker Monorepo

This repository is split into two separate apps:

- `server/` for backend logic and APIs
- `client/` for frontend UI and API integration

## Run Backend

```bash
cd server
npm install
npm run dev
```

Backend runs on `http://localhost:4000`.

## Run Frontend

```bash
cd client
npm install
npm start
```

Frontend runs on `http://localhost:5173` and calls backend at `http://localhost:4000`.

## Key Design Decisions

- **Monorepo with separate apps:** kept `client/` and `server/` independent so each side can be developed/deployed separately.
- **Persistence mechanism:** used JSON file storage (`server/data/expenses.json`) for zero-setup local persistence and easy review.
- **Money representation:** amount is stored as numeric value with validation (`positive`, `finite`, `multipleOf(0.01)`) to keep API behavior predictable for this scope.
- **Resilience-first UX:** UI includes loading/error states and in-flight submit locking to handle retries, slow APIs, and duplicate clicks safely.

## Timebox Trade-offs

- Chose **file persistence** over PostgreSQL/SQLite to reduce setup and keep delivery fast.
- Kept the UI intentionally simple (plain HTML/CSS/JS) and focused on correctness over visual complexity.
- Implemented only the required expense flows (create/list/filter/sort/total) before adding optional enhancements.

## How I handled edge cases

- Duplicate submits are guarded in the client by disabling submit while a request is in-flight.
- Invalid money input is rejected server-side (negative/zero/non-finite values are not accepted).
- Expense listing is always sorted newest-first on the backend to avoid client-side ordering drift.
- Totals are computed from the currently returned list so filter + total always stay consistent.
