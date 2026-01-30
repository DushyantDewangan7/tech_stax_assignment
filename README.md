# GitHub Webhook Polling System (MERN)

## Overview
A full-stack MERN application that integrates with GitHub Webhooks to track repository events (Push, Pull Request, Merge) in real-time. The system ingests webhook payloads into MongoDB and updates a React frontend via intelligent polling.

## Architecture

**GitHub** → (Webhook) → **Express Backend** → **MongoDB**
                                        ↑
                                     (Polling 15s)
                                        ↓
                                 **React Frontend**

1.  **Ingestion**: GitHub sends a payload to `POST /webhook/github`.
2.  **Processing**: Backend validates headers, extracts relevant data (Commit Hash, PR ID, etc.), and maps it to a strict `Event` schema.
3.  **Storage**: Events are stored in MongoDB with unique constraints to prevent duplication.
4.  **Display**: Frontend polls `GET /api/events` every 15 seconds to fetch and display the latest activities.

## Tech Stack
-   **Frontend**: React, Vite, Tailwind CSS, Axios, Date-fns
-   **Backend**: Node.js, Express, Mongoose
-   **Database**: MongoDB

## Webhook Setup
1.  Go to your GitHub Repository > **Settings** > **Webhooks** > **Add webhook**.
2.  **Payload URL**: `http://<YOUR_PUBLIC_IP>:5000/webhook/github`
3.  **Content type**: `application/json`
4.  **Events**: Select **Push** and **Pull requests**.

## Polling Logic
The frontend uses a React `useEffect` hook with `setInterval` to fetch data from the backend every 15 seconds. This ensures near real-time updates without the complexity of WebSockets, suitable for this use case. Use of `formatDistanceToNow` ensures timestamps remain relative and readable.

## Run Locally

### Prerequisites
- Node.js & npm
- MongoDB (running on `localhost:27017`)

### Backend
```bash
cd backend
npm install
# Create .env: PORT=5000, MONGO_URI=mongodb://localhost:27017/webhook_polling_db
node server.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` to view the event stream.
