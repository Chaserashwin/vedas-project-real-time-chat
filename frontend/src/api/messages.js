import { apiClient } from './client.js';

export const fetchMessages = async () => {
  const response = await apiClient.get('/messages');
  return response.data.data;
};

export const sendMessage = async ({ username, message }) => {
  const response = await apiClient.post('/messages', { username, message });
  return response.data.data;
};

export const checkHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

