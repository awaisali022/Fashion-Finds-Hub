const mongoose = require('mongoose');

// Disable command buffering to prevent api hangs when offline
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // options not strictly needed for Mongoose v6+ but good practice
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.warn('Warning: Server running without active MongoDB connection.');
  }
};

module.exports = connectDB;
