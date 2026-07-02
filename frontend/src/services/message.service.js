export const normalizeMessage = (message, fallback = {}) => ({
  id: message.id || fallback.id,
  username: message.username || fallback.username,
  message: message.message || fallback.message,
  timestamp: message.timestamp || fallback.timestamp || new Date().toISOString(),
  createdAt: message.createdAt || fallback.createdAt || new Date().toISOString(),
  updatedAt: message.updatedAt || fallback.updatedAt || new Date().toISOString(),
  localStatus: fallback.localStatus || message.localStatus || 'sent'
});

export const createLocalMessage = ({ username, message }) => {
  const now = new Date().toISOString();

  return {
    id: `local-${Date.now()}`,
    username,
    message,
    timestamp: now,
    createdAt: now,
    updatedAt: now,
    localStatus: 'sending'
  };
};

export const upsertMessage = (messages, incoming) => {
  const nextMessage = normalizeMessage(incoming);
  const index = messages.findIndex((message) => message.id === nextMessage.id);

  if (index >= 0) {
    const next = [...messages];
    next[index] = { ...next[index], ...nextMessage };
    return next;
  }

  return [...messages, nextMessage].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
};

