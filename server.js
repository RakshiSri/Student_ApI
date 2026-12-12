
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");

// Import routes
const studentRoutes = require("./routes/studentRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();
app.set("trust proxy", process.env.VERCEL ? 1 : false);
let databaseConnection;

async function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is required");
    }

    if (!databaseConnection) {
        databaseConnection = mongoose.connect(process.env.MONGO_URI)
            .then(() => undefined)
            .finally(() => {
                databaseConnection = undefined;
            });
    }

    await databaseConnection;
}

// --------------------
// B1: Basic Middleware
// --------------------

app.use(helmet());
app.use(cors());
app.use(express.json());

// Express 5 compatibility:
// Make req.query writable for express-mongo-sanitize
app.use((req, res, next) => {
    Object.defineProperty(req, "query", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: { ...req.query }
    });

    next();
});

// --------------------
// B6: Security Middleware
// --------------------

// Rate limiting: 100 requests per 15 minutes per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use(limiter);

// MongoDB input sanitization
app.use(mongoSanitize());

// XSS protection
app.use(xss());

// --------------------
// Health Check
// --------------------

const healthCheck = (req, res) => {
    res.status(200).json({
        status: "ok"
    });
};

app.get("/health", healthCheck);
app.get("/api/health", healthCheck);

// --------------------
// B3, B4 and B5: Routes
// --------------------

app.use("/api/students", studentRoutes);
app.use("/api/auth", authRoutes);

app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// --------------------
// Error Handling
// --------------------

app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

module.exports = { app, connectToDatabase };

if (require.main === module) {
    const PORT = process.env.PORT || 3001;

    connectToDatabase()
        .then(() => {
            console.log("MongoDB connected successfully!");

            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error(
                "MongoDB connection failed:",
                error instanceof Error ? error.name : "Unknown error"
            );
            process.exitCode = 1;
        });
}
