import dotenv from 'dotenv';

dotenv.config();

const LOCAL_CLIENT_URLS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

const normalizeClientUrl = (url) => url.replace(/\/+$/, '');

const parseClientUrls = (value, nodeEnv) => {
  const configuredUrls = value
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean)
    .map(normalizeClientUrl);

  const urls = configuredUrls.length > 0 ? configuredUrls : LOCAL_CLIENT_URLS;
  const allowedUrls = new Set(urls);

  if (nodeEnv !== 'production') {
    LOCAL_CLIENT_URLS.forEach((url) => allowedUrls.add(url));
  }

  return [...allowedUrls];
};

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  clientUrls: parseClientUrls(process.env.CLIENT_URL || '', nodeEnv),
  mongoUri: process.env.MONGO_URI || '',
  nodeEnv,
  port: Number(process.env.PORT || 5000)
};

export default env;
