import { SOCKET_EVENTS } from './events.js';
import { registerChatHandlers } from './chat.socket.js';

export const registerSocketHandlers = (io) => {
  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    registerChatHandlers(io, socket);
  });
};

