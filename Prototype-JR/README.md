# NoteStack — React + Flask Full-Stack Demo

A minimal notes app that demonstrates React (frontend) communicating with a Flask REST API (backend).

```
fullstack-app/
├── backend/
│   ├── app.py            # Flask API (4 endpoints)
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── vite.config.js    # Dev proxy: /api → Flask :5000
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx       # React UI components
        └── index.css
```

## Architecture

```
React (port 3000)  ──fetch(/api/*)──▶  Flask (port 5000)  ──▶  In-memory list
       ▲                                       │
       └──────────── JSON response ────────────┘
```

The Vite dev server proxies all `/api/*` requests to Flask so you never have to worry about CORS during development.

## Quick Start

### 1 — Backend (Flask)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
# Running on http://localhost:5000
```

### 2 — Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

## Flask API Reference

| Method | Path             | Description        |
|--------|------------------|--------------------|
| GET    | /api/health      | Server health check|
| GET    | /api/notes       | List all notes     |
| POST   | /api/notes       | Create a note      |
| DELETE | /api/notes/:id   | Delete a note      |

### POST /api/notes — request body

```json
{ "title": "My note", "body": "Some content" }
```

## Key Concepts Demonstrated

- **fetch() API** — React calls Flask endpoints using the browser's native fetch
- **CORS** — `flask-cors` allows cross-origin requests (or the Vite proxy sidesteps it)
- **REST conventions** — GET / POST / DELETE mapped to CRUD operations
- **JSON** — Flask returns `jsonify()` responses; React parses them with `.json()`
- **State management** — React `useState` keeps the note list in sync after mutations
- **Error handling** — both sides validate input and return appropriate status codes
