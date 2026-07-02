import ApiError from './ApiError.js';

const USERNAME_MIN_LENGTH = 2;
const USERNAME_MAX_LENGTH = 32;
const MESSAGE_MAX_LENGTH = 1000;
const DEFAULT_HISTORY_LIMIT = 100;
const MAX_HISTORY_LIMIT = 200;

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');

export const validateUsername = (payload = {}) => {
  const username = cleanString(payload.username);
  const errors = [];

  if (!username) {
    errors.push({ field: 'username', message: 'Username is required' });
  }

  if (username && username.length < USERNAME_MIN_LENGTH) {
    errors.push({
      field: 'username',
      message: `Username must be at least ${USERNAME_MIN_LENGTH} characters`
    });
  }

  if (username.length > USERNAME_MAX_LENGTH) {
    errors.push({
      field: 'username',
      message: `Username must be at most ${USERNAME_MAX_LENGTH} characters`
    });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Invalid username', errors);
  }

  return username;
};

export const validateMessagePayload = (payload = {}) => {
  const username = validateUsername(payload);
  const message = cleanString(payload.message);
  const errors = [];

  if (!message) {
    errors.push({ field: 'message', message: 'Message is required' });
  }

  if (message.length > MESSAGE_MAX_LENGTH) {
    errors.push({
      field: 'message',
      message: `Message must be at most ${MESSAGE_MAX_LENGTH} characters`
    });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Invalid message payload', errors);
  }

  return { username, message };
};

export const parseHistoryLimit = (rawLimit) => {
  if (rawLimit === undefined) {
    return DEFAULT_HISTORY_LIMIT;
  }

  const limit = Number(rawLimit);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_HISTORY_LIMIT) {
    throw new ApiError(400, `Limit must be an integer between 1 and ${MAX_HISTORY_LIMIT}`);
  }

  return limit;
};

