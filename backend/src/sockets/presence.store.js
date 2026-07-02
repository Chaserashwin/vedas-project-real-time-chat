const usersBySocket = new Map();

export const addUser = (socketId, username) => {
  usersBySocket.set(socketId, username);
};

export const removeUser = (socketId) => {
  usersBySocket.delete(socketId);
};

export const getOnlineUsers = () => [...new Set(usersBySocket.values())].sort((a, b) => a.localeCompare(b));

export const getUsernameBySocket = (socketId) => usersBySocket.get(socketId) || '';

