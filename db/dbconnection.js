
// src/config/db.js (or wherever your connection file is)

import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // Corrected connection: Removed 'useNewUrlParser' and 'useUnifiedTopology' 
    // as they are no longer supported or necessary in recent Mongoose versions (6.x+).
    await mongoose.connect('mongodb+srv://skshimul79977007:tiBPI7LUbBnOwdoE@cluster0.cwfmg5j.mongodb.net/aiblog');
    
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1); // Exit the process with an error code
  }
};

export default connectDB;