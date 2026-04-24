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
