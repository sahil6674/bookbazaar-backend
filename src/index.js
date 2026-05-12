const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const bookRoutes = require("./routes/book.routes");
const userRoutes = require("./routes/user.routes");

// Import routes
const authRoutes = require("./routes/auth.routes");

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ── MIDDLEWARE ──
// Allow frontend (localhost:3000) to call this backend
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

// Parse incoming JSON bodies
// Without this, req.body would be undefined
app.use(express.json());

// ── TEST ROUTE ──
// Visit localhost:5000/api/health to check if server is running
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "BookBazaar API is running"
    });
});

// All auth routes start with /api/auth
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);

// ── START SERVER ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});