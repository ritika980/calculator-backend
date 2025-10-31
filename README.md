# Calculator Server

Simple Express server to store and serve calculator history. Supports MongoDB when `MONGODB_URI` is set; otherwise uses in-memory storage.

Endpoints:
- GET /api/history
- POST /api/calculation { expression, result, userId? }
- DELETE /api/history/:id
- DELETE /api/history

Run:

1. cd server
2. npm install
3. npm run dev

Set `MONGODB_URI` in `.env` to enable MongoDB.
