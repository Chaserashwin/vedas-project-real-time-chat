import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { corsOptions } from './config/cors.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import env from './config/env.js';
import { registerSocketHandlers } from './sockets/index.js';

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: corsOptions,
  pingInterval: 25000,
  pingTimeout: 20000
});

app.set('io', io);
registerSocketHandlers(io);

const startServer = async () => {
  await connectDatabase();

  httpServer.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Closing server.`);

  io.close();
  httpServer.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  shutdown('unhandledRejection');
});

startServer().catch((error) => {
  console.error('Unable to start server:', error);
  process.exit(1);
});

