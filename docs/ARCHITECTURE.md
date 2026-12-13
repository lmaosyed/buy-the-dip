# Architecture

A stock-analysis dashboard with screening, technical indicators, portfolio inspection, and alert workflows.

## Data flow

Dashboard → FastAPI → stock/price/score tables → indicators → charts and tables.

## Code map

`frontend/src/app/` contains pages; `frontend/src/lib/api.ts` wraps API calls; `backend/app/routers/` handles endpoints; `backend/app/services/` implements analysis; `backend/scripts/` holds ingestion and synthetic seeding.

## Boundaries

Earnings predictions are synthetic examples, and portions of the dashboard use illustrative data. Options and live ingestion require external services. Alert delivery and trading execution are not implemented. FinBERT is opt-in via backend/requirements-ml.txt and ENABLE_FINBERT=true. SQLite is the default local database; MongoDB is only needed for news storage.
