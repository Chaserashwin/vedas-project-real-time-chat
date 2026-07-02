# Realtime Chat Application

A complete full-stack realtime chat application built with Node.js, Express, Socket.io, MongoDB, React, Vite, Axios, and React Router.

## Features

- Dummy username login with LocalStorage persistence
- MongoDB-backed chat history
- REST API for sending and fetching messages
- Socket.io realtime broadcasting
- Online users list and connection status
- Typing indicators
- Delivered and read receipt states
- Auto-scroll to newest message
- Loading, empty, reconnect, and API error states
- Responsive chat UI for desktop and mobile
- Global backend error handling, 404 handling, CORS, Helmet, compression, and request logging
- Axios response interceptors and Socket.io error handling

## Architecture

The backend follows an MVC layout. Controllers handle HTTP concerns, services own business logic and database access, models define MongoDB documents, middleware centralizes cross-cutting behavior, and sockets are isolated from REST routes.

The frontend keeps API clients, socket clients, shared chat state, hooks, pages, and presentational components separate. `ChatContext` coordinates history loading, optimistic sends, live message updates, typing, presence, receipts, reconnect notices, and persisted username state.

## Folder Structure

```text
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    sockets/
    utils/
    app.js
    server.js
  .env.example
  package.json
  README.md

frontend/
  src/
    api/
    components/
    context/
    hooks/
    pages/
    services/
    socket/
    styles/
    utils/
    App.jsx
    main.jsx
  .env.example
  package.json
```

## Tech Stack

- Backend: Node.js, Express.js, Socket.io, MongoDB, Mongoose, dotenv, cors, helmet, compression, morgan
- Frontend: React, Vite, React Router, Axios, Socket.io Client, Lucide React

## Setup

Install dependencies for both apps:

```bash
npm run install:all
```

Or install them separately:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Environment Variables

Backend `backend/.env`:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/realtime-chat
PORT=5000
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
NODE_ENV=development
```

Frontend `frontend/.env`:

```bash
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Database Setup

Use a local MongoDB instance or MongoDB Atlas. The application requires a valid `MONGO_URI`. Messages are stored in the `messages` collection with:

- `username`
- `message`
- `timestamp`
- `createdAt`
- `updatedAt`

## Run Backend

```bash
cd backend
npm run dev
```

Production start:

```bash
cd backend
npm start
```

## Run Frontend

```bash
cd frontend
npm run dev
```

Build:

```bash
cd frontend
npm run build
```

Preview:

```bash
cd frontend
npm run preview
```

## API Documentation

Base URL: `http://localhost:5000/api`

### Health

`GET /health`

Response:

```json
{
  "success": true
}
```

### Fetch Chat History

`GET /messages`

Optional query:

- `limit`: integer from `1` to `200`, defaults to `100`

Response:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "66f000000000000000000000",
      "username": "Asha",
      "message": "Hello",
      "timestamp": "2026-07-02T12:00:00.000Z",
      "createdAt": "2026-07-02T12:00:00.000Z",
      "updatedAt": "2026-07-02T12:00:00.000Z"
    }
  ]
}
```

### Send Message

`POST /messages`

Body:

```json
{
  "username": "Asha",
  "message": "Hello"
}
```

Response status: `201 Created`

```json
{
  "success": true,
  "data": {
    "id": "66f000000000000000000000",
    "username": "Asha",
    "message": "Hello",
    "timestamp": "2026-07-02T12:00:00.000Z",
    "createdAt": "2026-07-02T12:00:00.000Z",
    "updatedAt": "2026-07-02T12:00:00.000Z"
  }
}
```

## Socket Events

Client emits:

- `join`: `{ "username": "Asha" }`
- `new_message`: `{ "username": "Asha", "message": "Hello" }`
- `typing`: `{ "username": "Asha" }`
- `stop_typing`: `{ "username": "Asha" }`
- `message_read`: `{ "messageId": "...", "username": "Asha" }`

Server emits:

- `receive_message`: broadcasts saved messages to every connected client
- `online_users`: sends `{ users, count }`
- `message_delivered`: marks messages delivered to online clients
- `message_read`: broadcasts simple read receipts
- `typing` and `stop_typing`: forwards typing state to other clients
- `socket_error`: returns validation and server-side socket errors

Socket.io reconnect is enabled on the frontend. When the client reconnects, it rejoins the chat room and displays a reconnect notification.

## Design Decisions

- REST `POST /api/messages` is the primary send path used by the UI, and the backend broadcasts successful writes through Socket.io so API and realtime behavior remain consistent.
- The backend also implements the `new_message` socket event for clients that prefer socket-only sending.
- Read receipts are intentionally simple: a focused connected client emits `message_read` when it receives a message from another user.
- Delivered receipts are derived from live online users and are not persisted, while every actual message is persisted in MongoDB.
- The frontend uses optimistic local messages and reconciles them with saved MongoDB messages once the API responds.

## Assumptions

- This is a single shared chat room.
- Authentication is a dummy username login by design.
- The requested React Native preference was satisfied through the allowed React + Vite fallback so the implementation can be built and verified in this workspace.
- MongoDB must be available locally or through Atlas before running the backend.

## Deployment Guide

### Backend on Render or Railway

1. Set the root directory to `backend` or use the root `Procfile`.
2. Set environment variables: `MONGO_URI`, `PORT`, `CLIENT_URL`, `NODE_ENV=production`.
3. Use build command `npm install`.
4. Use start command `npm start`.
5. Set `CLIENT_URL` to the deployed frontend URL.

### Frontend on Vercel or Netlify

1. Set the root directory to `frontend`.
2. Set environment variables: `VITE_API_URL` and `VITE_SOCKET_URL`.
3. Use build command `npm run build`.
4. Publish `dist`.
5. Ensure the backend CORS `CLIENT_URL` matches the deployed frontend origin.

## Future Improvements

- Add real authentication and user profiles.
- Persist read receipts per user for multi-device history.
- Add private rooms and direct messages.
- Add pagination or infinite scroll for long histories.
- Add automated integration tests with an in-memory MongoDB server.
