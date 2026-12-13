# BuyTheDip — Equity Intelligence Terminal

A stock-analysis dashboard with screening, technical indicators, portfolio inspection, and alert workflows.

**Stack:** Next.js, React, TypeScript, FastAPI, SQLAlchemy, pandas; optional PostgreSQL and MongoDB.

## What you can explore

- Synthetic DEMO1–DEMO8 seed data makes the dashboard inspectable offline.
- Stock detail charts, screening, holdings analysis, and stored alerts.
- JSON-safe indicators for short price histories and latest-score-only screening.

## Quick start

Run from the repository root. Python commands assume Python 3.12; JavaScript projects use Node.js 24. On Windows, activate virtual environments with `.venv\Scripts\activate`.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r backend/requirements.txt
cd backend
cp .env.example .env
python -m scripts.seed_demo
uvicorn app.main:app --reload
# In another terminal, from the repository root:
cd frontend
npm ci
npm run dev
```

http://localhost:3000 (API documentation: http://localhost:8000/docs)

## How it works

Dashboard → FastAPI → stock/price/score tables → indicators → charts and tables.

`frontend/src/app/` contains pages; `frontend/src/lib/api.ts` wraps API calls; `backend/app/routers/` handles endpoints; `backend/app/services/` implements analysis; `backend/scripts/` holds ingestion and synthetic seeding.

## Validate changes

```sh
pip install pytest httpx
PYTHONPATH=backend python -m pytest -q backend/tests
cd frontend
npm ci
npm run build
```

See [verification notes](docs/VERIFICATION.md) for the checks performed and their boundaries.

## Scope and limitations

Earnings predictions are synthetic examples, and portions of the dashboard use illustrative data. Options and live ingestion require external services. Alert delivery and trading execution are not implemented. FinBERT is opt-in via backend/requirements-ml.txt and ENABLE_FINBERT=true. SQLite is the default local database; MongoDB is only needed for news storage.

Local credentials, personal records, uploads, recordings, and generated model/data files are excluded. See [security notes](SECURITY.md) and [contributing](CONTRIBUTING.md).
