import ApiError from '../utils/ApiError.js';
import env from './env.js';

export const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin || env.clientUrls.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new ApiError(403, 'Origin is not allowed by CORS policy'));
  }
};

