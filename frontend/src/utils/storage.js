const USERNAME_KEY = 'realtime-chat-username';

export const getStoredUsername = () => localStorage.getItem(USERNAME_KEY) || '';

export const storeUsername = (username) => {
  localStorage.setItem(USERNAME_KEY, username);
};

export const clearStoredUsername = () => {
  localStorage.removeItem(USERNAME_KEY);
};

