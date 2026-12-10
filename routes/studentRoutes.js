
const express = require("express");
const { body, param, validationResult } = require("express-validator");

const router = express.Router();

const studentController = require("../controllers/studentController");
const authMiddleware = require("../middleware/authMiddleware");

// Protect all student routes
router.use(authMiddleware);

// Check validation errors
const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg
        });
    }

    next();
};

// GET /api/students
router.get("/", studentController.getAllStudents);

// GET /api/students/:id
router.get(
    "/:id",
    param("id").isMongoId().withMessage("Invalid student ID"),
    validateRequest,
    studentController.getStudentById
);

// POST /api/students
router.post(
    "/",
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("rollNumber").trim().notEmpty().withMessage("Roll number is required"),
    body("email").isEmail().withMessage("Enter a valid email"),
    validateRequest,
    studentController.createStudent
);

// PUT /api/students/:id
router.put(
    "/:id",
    param("id").isMongoId().withMessage("Invalid student ID"),
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("rollNumber").trim().notEmpty().withMessage("Roll number is required"),
    body("email").isEmail().withMessage("Enter a valid email"),
    validateRequest,
    studentController.updateStudent
);

// PATCH /api/students/:id
router.patch(
    "/:id",
    param("id").isMongoId().withMessage("Invalid student ID"),
    body().custom((value) => {
        if (!value || Object.keys(value).length === 0) {
            throw new Error("Provide at least one field to update");
        }
        return true;
    }),
    validateRequest,
    studentController.patchStudent
);

// DELETE /api/students/:id
router.delete(
    "/:id",
    param("id").isMongoId().withMessage("Invalid student ID"),
    validateRequest,
    studentController.deleteStudent
);

module.exports = router;
