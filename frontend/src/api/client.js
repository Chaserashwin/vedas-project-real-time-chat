import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'The server could not be reached. Check the API URL and network connection.';
    const apiError = new Error(message);

    apiError.status = error.response?.status || 0;
    apiError.errors = error.response?.data?.errors || [];

    return Promise.reject(apiError);
  }
);

