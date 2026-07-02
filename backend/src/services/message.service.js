import Message from '../models/Message.js';
import { parseHistoryLimit, validateMessagePayload } from '../utils/validators.js';

const serializeMessage = (message) => ({
  id: message._id.toString(),
  username: message.username,
  message: message.message,
  timestamp: message.timestamp.toISOString(),
  createdAt: message.createdAt.toISOString(),
  updatedAt: message.updatedAt.toISOString()
});

export const createMessage = async (payload) => {
  const cleanPayload = validateMessagePayload(payload);
  const message = await Message.create({
    ...cleanPayload,
    timestamp: new Date()
  });

  return serializeMessage(message);
};

export const getMessages = async (query = {}) => {
  const limit = parseHistoryLimit(query.limit);
  const messages = await Message.find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .lean();

  return messages
    .reverse()
    .map((message) => ({
      id: message._id.toString(),
      username: message.username,
      message: message.message,
      timestamp: message.timestamp.toISOString(),
      createdAt: message.createdAt.toISOString(),
      updatedAt: message.updatedAt.toISOString()
    }));
};

