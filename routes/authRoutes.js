
const express = require("express");
const router = express.Router();

const {
    register,
    login,
    refresh
} = require("../controllers/authController");

// Register a new user
router.post("/register", register);

// Login an existing user
router.post("/login", login);

// Refresh access token
router.post("/refresh", refresh);

module.exports = router;
