const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/auth.controller");

// POST /api/auth/register → runs register controller
router.post("/register", register);

// POST /api/auth/login → runs login controller
router.post("/login", login);

module.exports = router;