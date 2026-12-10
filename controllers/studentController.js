
const Student = require("../models/Student");

// GET: Fetch all students

exports.getAllStudents = async (req, res) => {
    try {
        // Get pagination and filter values
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.max(1, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;

        // Search students by name
        const filter = {};

        if (req.query.search) {
            filter.name = {
                $regex: req.query.search,
                $options: "i"
            };
        }

        // Sort students by marks
        let sortOption = {};

        if (req.query.sort === "marks") {
            sortOption = { "marks.score": -1 };
        }

        // Fetch students and total count
        const students = await Student.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const total = await Student.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: students,
            total: total,
            page: page,
            limit: limit,
            totalPages: Math.ceil(total / limit)
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET: Fetch one student
exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST: Create a student
exports.createStudent = async (req, res) => {
    try {
        const student = await Student.create(req.body);

        res.status(201).json({
            success: true,
            id: student._id
        });
    } catch (error) {
        const status = error.code === 11000 ? 400 : 500;

        res.status(status).json({
            success: false,
            message: error.code === 11000
                ? "Roll number or email already exists"
                : error.message
        });
    }
};

// PUT: Replace student details
exports.updateStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// PATCH: Update selected student fields
exports.patchStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE: Remove a student
exports.deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(204).send();
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
