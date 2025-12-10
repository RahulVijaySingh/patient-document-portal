# Patient Document Portal

A simple full-stack app where patients can upload, view, download, and delete medical documents (PDFs).

## Tech Stack

- Frontend: React (Vite)
- Backend: Node.js + Express
- Database: SQLite
- Storage: Local `uploads/` folder

## Project Structure

- `design.md` – Design document and answers.
- `backend/` – Express API, file uploads, SQLite.
- `frontend/` – React UI.

## How to Run Locally

### 1. Backend

```bash
cd backend
npm install
npm run dev   # or: npm start
```

Backend runs at `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown in the terminal (e.g., `http://localhost:5173`).

## API Endpoints

- `POST /documents/upload` – Upload PDF (field name: `file`)
- `GET /documents` – List documents
- `GET /documents/:id` – Download a document
- `DELETE /documents/:id` – Delete a document
