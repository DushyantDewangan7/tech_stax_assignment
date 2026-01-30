# webhook-repo

## Purpose
The main application repository. It receives webhooks from `action-repo`, stores them in MongoDB, and displays them via a React frontend.

## Tech Stack
-   **Backend**: Node.js, Express, Mongoose
-   **Frontend**: React, Vite, Tailwind CSS
-   **Database**: MongoDB

## Architecture
**Two-Repo System**:
1.  `action-repo` (GitHub): Generates events (Push, PR, Merge).
2.  `webhook-repo` (This Repo): Recives events, acts as Backend & Frontend.

## Local Setup

### Backend
```bash
cd backend
npm install
node server.js
```
*Runs on port 5000* - Exposes `POST /webhook/github`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
*Runs on port 5173* - Polls backend every 15s.

## Verification
-   **Events**: Push/PR from `action-repo` appear in UI.
-   **Formatting**: Timestamps include "UTC".
