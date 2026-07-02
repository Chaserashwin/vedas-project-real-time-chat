import { createMessage } from '../services/message.service.js';
import ApiError from '../utils/ApiError.js';
import { validateUsername } from '../utils/validators.js';
import { broadcastMessage, broadcastOnlineUsers } from './broadcast.js';
import { SOCKET_EVENTS } from './events.js';
import { addUser, getUsernameBySocket, removeUser } from './presence.store.js';

const acknowledge = (callback, payload) => {
  if (typeof callback === 'function') {
    callback(payload);
  }
};

const emitSocketError = (socket, error, callback) => {
  const statusCode = error.statusCode || 500;
  const payload = {
    success: false,
    message: error.message || 'Socket request failed',
    statusCode,
    details: error.details || []
  };

  socket.emit(SOCKET_EVENTS.SOCKET_ERROR, payload);
  acknowledge(callback, payload);
};

export const registerChatHandlers = (io, socket) => {
  socket.on(SOCKET_EVENTS.JOIN, (payload = {}, callback) => {
    try {
      const username = validateUsername(payload);

      socket.data.username = username;
      socket.join('global-chat');
      addUser(socket.id, username);
      broadcastOnlineUsers(io);

      acknowledge(callback, {
        success: true,
        username,
        users: socket.adapter.rooms.get('global-chat')?.size || 1
      });
    } catch (error) {
      emitSocketError(socket, error, callback);
    }
  });

  socket.on(SOCKET_EVENTS.NEW_MESSAGE, async (payload = {}, callback) => {
    try {
      const username = payload.username || getUsernameBySocket(socket.id);
      const message = await createMessage({ ...payload, username });

      broadcastMessage(io, message);
      acknowledge(callback, { success: true, data: message });
    } catch (error) {
      emitSocketError(socket, error, callback);
    }
  });

  socket.on(SOCKET_EVENTS.TYPING, (payload = {}) => {
    const username = payload.username || getUsernameBySocket(socket.id);

    if (username) {
      socket.broadcast.emit(SOCKET_EVENTS.TYPING, { username });
    }
  });

  socket.on(SOCKET_EVENTS.STOP_TYPING, (payload = {}) => {
    const username = payload.username || getUsernameBySocket(socket.id);

    if (username) {
      socket.broadcast.emit(SOCKET_EVENTS.STOP_TYPING, { username });
    }
  });

  socket.on(SOCKET_EVENTS.MESSAGE_READ, (payload = {}) => {
    if (!payload.messageId) {
      emitSocketError(socket, new ApiError(400, 'messageId is required for read receipts'));
      return;
    }

    const username = payload.username || getUsernameBySocket(socket.id);

    io.emit(SOCKET_EVENTS.MESSAGE_READ, {
      messageId: payload.messageId,
      username,
      readAt: new Date().toISOString()
    });
  });

  socket.on('error', (error) => {
    emitSocketError(socket, error);
  });

  socket.on(SOCKET_EVENTS.DISCONNECT, () => {
    removeUser(socket.id);
    broadcastOnlineUsers(io);
  });
};

