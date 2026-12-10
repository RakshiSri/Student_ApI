
const express = require("express");
const { body, validationResult } = require("express-validator");
const router = express.Router();

const {
    register,
    login,
    refresh
} = require("../controllers/authController");

const validateRegistrationEmail = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg
        });
    }

    next();
};

// Register a new user
router.post(
    "/register",
    body("email")
        .notEmpty().withMessage("All fields are required")
        .bail()
        .isEmail().withMessage("Enter a valid email"),
    validateRegistrationEmail,
    register
);

// Login an existing user
router.post("/login", login);

// Refresh access token
router.post("/refresh", refresh);

module.exports = router;
