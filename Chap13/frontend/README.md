# Chapter 12 - Building the Full-Stack Application

React frontend (Vite + Redux Toolkit + React Router v7) that consumes the Chapter 11 API.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Requires the Chapter 11 backend running on `http://localhost:3000` (CORS allowing `http://localhost:5173`). With the Vite proxy active, `VITE_API_URL` can be just `/api`.
