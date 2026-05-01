const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing. Please set your MongoDB Atlas connection string in .env');
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('DB Connection Error:', error.message);
    console.error('Hint: Verify Atlas username/password, DB name, and Network Access IP allowlist.');
    throw error;
  }
};

module.exports = connectDB;