const mongoose = require('mongoose');

let activeConnectPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (activeConnectPromise) {
    return activeConnectPromise;
  }

  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not defined in the environment configuration.');
    }

    activeConnectPromise = mongoose.connect(uri, {
      dbName: 'bookloop',
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 20000,
    });

    const conn = await activeConnectPromise;
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection error: ${error.message}`);
    throw error;
  } finally {
    activeConnectPromise = null;
  }
};

module.exports = connectDB;
