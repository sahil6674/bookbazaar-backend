const mongoose = require("mongoose");

async function connectDB() {
    try{
        // mongoose.connect() takes the MongoDB URI from .env
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB connected successfully");
    } catch(error){
        // If connection fails, log the error and stop the server
        console.error("MongoDB connection failed", error.message);
        process.exit(1);  // Exit with failure code
    }
}

module.exports = connectDB;