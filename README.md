# Expense Tracker Backend

A minimal production-style backend for a personal expense tracker.

## Tech Stack

- Node.js + Express
- File-based JSON persistence (`data/expenses.json`)
- Zod for input validation

## Why JSON file persistence?

For this exercise, JSON file storage is a practical middle-ground:

- Persistent across server restarts (unlike pure in-memory).
- Very easy to run locally with zero DB setup.
- Keeps the architecture simple while still handling real-world behavior like refresh/retry flows.

For larger scale or concurrent multi-user usage, this can be replaced with PostgreSQL or another database.

## Data Model

Each expense has:

- `id`
- `amount` (number with 2-decimal precision expected)
- `category`
- `description`
- `date`
- `created_at`

## API

### Health

- `GET /health`

### Create expense

- `POST /api/expenses`
- Body:

```json
{
  "amount": 120.5,
  "category": "Food",
  "description": "Lunch",
  "date": "2026-04-24"
}
```

### List expenses (filter + sort + total)

- `GET /api/expenses`
- Optional query:
  - `category=Food`
- Response includes:
  - `items` sorted by date descending (newest first)
  - `total` for current filtered list
  - `count`

## Run

```bash
npm install
npm run dev
```

Default port: `4000` (override via `.env` with `PORT=xxxx`).
