import { SOCKET_EVENTS } from './events.js';
import { getOnlineUsers } from './presence.store.js';

export const broadcastOnlineUsers = (io) => {
  io.emit(SOCKET_EVENTS.ONLINE_USERS, {
    users: getOnlineUsers(),
    count: getOnlineUsers().length
  });
};

export const broadcastMessage = (io, message) => {
  io.emit(SOCKET_EVENTS.RECEIVE_MESSAGE, {
    message,
    delivered: true,
    read: false
  });

  io.emit(SOCKET_EVENTS.MESSAGE_DELIVERED, {
    messageId: message.id,
    deliveredAt: new Date().toISOString(),
    deliveredTo: getOnlineUsers().filter((username) => username !== message.username)
  });
};

