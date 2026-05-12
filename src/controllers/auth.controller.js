const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ── HELPER: Generate JWT Token ──
// We'll reuse this in both register and login
function generateToken(userId){
    return jwt.sign(
        { userId },                 // payload — what we store in the token
        process.env.JWT_SECRET,     // secret key from .env
        { expiresIn: "7d" }         // token expires in 7 days
    );
}

// ── REGISTER ──
// POST /api/auth/register
async function register(req, res){
    try{
        // 1. Get data from request body
        const { name, email, password, phone } = req.body;

        if(!name || !email || !password || !phone){
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({
                success: false,
                message: "This email is already registered"
            });
        }

        // 4. Hash the password
        // 10 = "salt rounds" — how strong the hashing is
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Create new user in database
        const user = await User.create({
            name,
            email,
            password: hashedPassword,       // store hash, never plain text
            phone,
        });

        // 6. Generate JWT token
        const token = generateToken(user._id);

        // 7. Send response
        // We never send the password back — even hashed
        res.status(201).json({
            success: true,
            message: "Account created successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
            },
        });

    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({
            success: false,
            message: "Server error. Please try again.",
        });
    }
}

// ── LOGIN ──
// POST /api/auth/login
async function login(req, res){
    try{
        // 1. Get data from request body
        const { email, password } = req.body;

        // 2. Validate required fields
        if(!email || !password){
            return res.status(400).json({
                status: false,
                message: "Email and password are required",
            });
        }

        // 3. Find user by email
        const user = await User.findOne({ email });
        if(!user){
            // Use vague message for security
            // Don't say "email not found" — that reveals registered emails
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        // 4. Compare password with stored hash
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if(!isPasswordCorrect){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        // Generate JWT token 
        const token = generateToken(user._id);

        // 6. Send response
        res.status(200).json({
            success: true,
            message: "Login Successfully",
            token,
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                location: user.location,
            },
        });

    } catch (error) {
        console.error("Login Error", error);
        res.status(500).json({
            success: false,
            message: "Server error. Please try again.",
        });
    }
}

module.exports = { register, login };