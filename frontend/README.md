# Frontend — IITM Study Buddy

React 18 single-page app (Create React App) for the student and instructor experience, including the Study Buddy chatbot UI. It talks to the Flask backend at `http://localhost:5000`.

## Scripts

```bash
npm install     # install dependencies
npm start       # dev server at http://localhost:3000
npm run build   # production build into build/
```

Make sure the backend is running first (see the root [README](../README.md)).

## Structure

```
src/
├── App.js            # routes
├── components/       # reusable UI (StudyBuddy, ProtectedRoute, cards, buttons…)
├── pages/            # screens (dashboards, course content, login, profile…)
└── static/           # images / logos
```
