const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function protect(req, res, next){
    try{
        // 1. Get token from Authorization header
        // Header looks like: "Bearer eyJhbGciOiJIUzI1NiJ9..."
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                success: false,
                message: "Unauthorized access. No token provided.",
            });
        }

        // 2. Extract just the token part (remove "Bearer ")
        const token = authHeader.split(" ")[1];

        // 3. Verify the token using our JWT_SECRET
        // If token is invalid or expired this will throw an error
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // decoded = { userId: "64abc123", iat: ..., exp: ... }

        // 4. Find the user from the database using the ID in the token
        // .select("-password") means fetch everything EXCEPT the password
        const user = await User.findById(decoded.userId).select("-password");

        if(!user){
            return res.status(401).json({
                success: false,
                message: "User no longer exists.",
            });
        }

        // 5. Attach user to the request object
        // Now any controller after this middleware can access req.user
        req.user = user;

        // 6. Call next() to move to the actual controller
        next();

    } catch (error) {
        // jwt.verify() throws an error if token is invalid/expired
        return res.status(401).json({
            success: false,
            message: "Not authorized. Invalid Token.",
        });
    }
}

module.exports = { protect };