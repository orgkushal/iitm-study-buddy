# IITM Study Buddy — Course Portal with a RAG Chatbot

A full-stack student-support platform for IIT Madras online-degree courses: role-based dashboards for students and instructors, course/assignment management, and a **retrieval-augmented "Study Buddy" chatbot** that answers questions from the actual course lecture transcripts and handbooks instead of hallucinating.

<p align="center">
  <img src="https://img.shields.io/badge/frontend-React%2018-61dafb" alt="React 18">
  <img src="https://img.shields.io/badge/backend-Flask-000000" alt="Flask">
  <img src="https://img.shields.io/badge/vector%20store-ChromaDB-ff6f61" alt="ChromaDB">
  <img src="https://img.shields.io/badge/LLM-Google%20Gemini-4285f4" alt="Gemini">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="License: MIT"></a>
</p>

## What it does

- **Role-based auth** — JWT-secured login with separate **student** and **instructor** experiences (passwords hashed with Werkzeug).
- **Course management** — instructors create courses, weeks, lectures, and graded assignments; students browse content, view lectures, and submit assignments.
- **Study Buddy (RAG chatbot)** — students ask natural-language questions and get answers grounded in the course's own lecture transcripts and reference PDFs, with the retrieval step keeping responses on-topic and citable rather than made up.
- **Wellbeing resources** — the knowledge base also includes the student handbook and stress-management material, so the assistant can help with more than coursework.

## How the RAG pipeline works

```
PDFs / transcripts ──▶ extract (pdfplumber) ──▶ clean (strip timestamps)
      ──▶ chunk (800 chars / 100 overlap) ──▶ embed (all-MiniLM-L6-v2)
      ──▶ store (ChromaDB) ──▶ retrieve top-k ──▶ Gemini generates the answer
```

1. **Ingest** — `rag_utils.py` reads each PDF with `pdfplumber` and strips lecture-transcript noise (VTT timestamps, "Refer Slide Time" markers).
2. **Chunk & embed** — text is split into overlapping chunks and embedded with the `all-MiniLM-L6-v2` sentence-transformer.
3. **Index** — embeddings are persisted in a local **ChromaDB** vector store (`chroma_db/`).
4. **Answer** — at query time the most relevant chunks are retrieved and passed to **Google Gemini** (`gemini_client.py`) to compose a grounded answer.

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 18, React Router, MUI + Ant Design, Axios, react-markdown |
| Backend | Flask, Flask-RESTful, Flask-JWT-Extended, SQLAlchemy |
| Database | SQLite (application data) |
| RAG | LangChain, ChromaDB, HuggingFace `sentence-transformers`, pdfplumber |
| LLM | Google Gemini (`google-genai`) |

## Project structure

```
.
├── backend/                  # Flask API + RAG pipeline
│   ├── app.py                # Flask app, auth, course/week/lecture/assignment routes
│   ├── routes.py             # Flask-RESTful resources incl. chatbot endpoints
│   ├── models.py             # SQLAlchemy models (User, Course, Week, Lecture, Assignment…)
│   ├── rag_utils.py          # PDF ingest → chunk → embed → retrieve → generate
│   ├── gemini_client.py      # Gemini client (API key from environment)
│   ├── requirements.txt
│   ├── .env.example
│   ├── PDFs/                 # FAQ (student handbook) + stress-management PDFs
│   └── Transcript/           # Course lecture transcripts (Software Engineering, Software Testing)
├── frontend/                 # React SPA (student + instructor UI, Study Buddy)
├── LICENSE
└── README.md
```

## Getting started

**Prerequisites:** Python 3.10, Node.js, and a Google Gemini API key ([free key here](https://aistudio.google.com/apikey)).

### 1. Backend (Flask API → http://localhost:5000)

```bash
cd backend

python -m venv env
source env/bin/activate          # Windows: .\env\Scripts\Activate

pip install -r requirements.txt

# set your Gemini key
cp .env.example .env             # then edit .env and add GEMINI_API_KEY

python app.py                    # run from backend/ — it loads PDFs/ and Transcript/ from here
```

**Build the chatbot knowledge base** (one-time, with the server running) — POST to these two endpoints (e.g. from Postman or curl):

```bash
curl -X POST http://localhost:5000/api/chatbot/create_knowledge_base
curl -X POST http://localhost:5000/api/chatbot/load_knowledge_base
```

### 2. Frontend (React SPA)

```bash
cd frontend
npm install
npm start
```

### Demo logins

| Role | Email | Password |
|---|---|---|
| Student | `student@ds.study.iitm.ac.in` | `student` |
| Instructor | `instructor@study.iitm.ac.in` | `instructor` |

## Chatbot API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/chatbot/create_knowledge_base` | Build embeddings from the PDFs/transcripts into ChromaDB |
| POST | `/api/chatbot/load_knowledge_base` | Load the persisted vector store |
| POST | `/api/chatbot/query` | Ask a question; returns a retrieval-grounded answer |
| POST | `/api/chatbot/query_code` | Code-focused question variant |

## Limitations & next steps

- **Secrets in config.** The Flask `JWT_SECRET_KEY` and app secret are currently hardcoded for local dev — move them to environment variables before any real deployment (the Gemini key already reads from `.env`).
- **SQLite dev database.** Fine for development; a production deployment would use Postgres.
- **Open CORS.** CORS is currently `*` for local development and should be scoped to the real frontend origin in production.
- **Evaluation.** Adding a small evaluation set for the RAG answers (retrieval hit-rate, answer relevance) would make quality measurable rather than anecdotal.

## License

MIT — see [LICENSE](LICENSE). © 2026 Kushal Mishra.
