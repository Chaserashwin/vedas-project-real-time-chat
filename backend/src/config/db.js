import mongoose from 'mongoose';
import env from './env.js';

export const connectDatabase = async () => {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is required to start the server');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(env.mongoUri, {
    autoIndex: env.nodeEnv !== 'production'
  });

  console.log(`MongoDB connected: ${connection.connection.host}`);
};

export const disconnectDatabase = async () => {
  await mongoose.connection.close();
};

