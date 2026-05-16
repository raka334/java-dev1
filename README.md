<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# FinSight - AI Personal Finance Dashboard

FinSight is a single-page personal finance dashboard with an AI assistant. It helps users track income and expenses, plan budgets, set savings goals, and view trends. The UI is a React + Vite app, and the AI chat endpoint is served by a simple Java HTTP server that also serves the built frontend.

View your app in AI Studio: https://ai.studio/apps/5b542ccc-d84a-44f6-90f8-aa093a4f7633

## Overview

- Purpose: track personal finances, visualize trends, and get AI guidance in one place
- Frontend: SPA with pages for dashboard, expenses, income, budget, goals, reports, and settings
- Data storage: localStorage for all user data (no database yet)
- AI assistant: FinSight chatbot calls Gemini with user financial context
- Server: plain Java HTTP server (no Spring, no build tool) for `/api/chat` and static assets

## Key Features

- Dashboard with summaries, health score, and charts
- Expense and income management (search, edit, delete, CSV export)
- Monthly budgeting with category insights
- Savings goals with progress tracking
- Trend analytics with charts
- Multi-currency support and live exchange rates
- Embedded AI assistant using Gemini

## Tech Stack

- Frontend: React 19, Vite, TypeScript, Tailwind CSS
- UI/Icons: lucide-react, custom UI components in [src/components](src/components)
- Charts: Recharts
- Dates: date-fns
- State/Data: React Context + localStorage in [src/store.tsx](src/store.tsx)
- AI: Gemini via REST API (Java) and via SDK in the dev server (Node)
- Java server: JDK built-in `HttpServer` with a minimal JSON parser in [Json.java](Json.java)

## Project Structure

- App entry: [src/main.tsx](src/main.tsx) and [src/App.tsx](src/App.tsx)
- Layout and routing: [src/Layout.tsx](src/Layout.tsx)
- Pages: [src/pages](src/pages)
- Shared UI: [src/components/ui.tsx](src/components/ui.tsx)
- Chatbot UI: [src/components/Chatbot.tsx](src/components/Chatbot.tsx)
- Types and helpers: [src/types.ts](src/types.ts), [src/utils.ts](src/utils.ts)
- Java server: [JavaServer.java](JavaServer.java), [ChatHandler.java](ChatHandler.java), [StaticHandler.java](StaticHandler.java), [Json.java](Json.java), [Util.java](Util.java)
- Node dev server: [server.ts](server.ts)

## How the App Works

- The SPA stores user data in localStorage and computes totals and charts in the browser.
- The chatbot sends `/api/chat` requests with summary stats and recent transactions.
- The Java server forwards those requests to Gemini and returns the AI response.
- In development, `npm run dev` uses the Node server in [server.ts](server.ts) with Vite middleware.
- In production-style runs, the Java server serves the built files from `dist/`.

## Environment Variables

- `GEMINI_API_KEY`: required for `/api/chat`

## Run Locally (Dev)

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local)
3. Run the app:
   `npm run dev`

## Run with the Simple Java Server (No Build Tool)

This serves the built frontend from `dist/` and exposes `POST /api/chat`.

1. Build the frontend:
   `npm run build`
2. Compile the Java server:
   `javac JavaServer.java ChatHandler.java StaticHandler.java Json.java Util.java`
3. Run the server (port 3000):
   `GEMINI_API_KEY=your_key_here java JavaServer`

Then open http://localhost:3000
