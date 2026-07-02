# Realtime Chat Backend

Express, MongoDB, and Socket.io backend for the realtime chat application.

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

Set `MONGO_URI`, `PORT`, and `CLIENT_URL` in `.env` before starting the server.

## API

- `GET /api/health` returns `{ "success": true }`
- `GET /api/messages` returns recent chat history
- `POST /api/messages` validates and stores a message, then broadcasts it to connected clients

## Socket Events

- `join`
- `new_message`
- `receive_message`
- `typing`
- `stop_typing`
- `online_users`
- `message_delivered`
- `message_read`
- `socket_error`

