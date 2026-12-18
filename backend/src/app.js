const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const compression = require("compression");
const helmet = require("helmet");
const env = require("./config/env");
const db = require("./config/db");

const errorHandler = require("./middleware/errorMiddleware");
const { sseHandler, versionHandler } = require("./utils/contentEvents");

// ======================================
// Web Portal & Admin Routes
// ======================================
const authRoutes = require("./web/routes/authRoutes");
const userRoutes = require("./web/routes/userRoutes");
const storyRoutes = require("./web/routes/storyRoutes");
const videoRoutes = require("./web/routes/videoRouters");
const newsletterRoutes = require("./web/routes/newsletterRoutes");
const contactRoutes = require("./web/routes/contactRoutes");
const uploadRoutes = require("./web/routes/upload");
const adminRoutes = require("./web/routes/adminRoutes");
const storyCategoryRoutes = require("./web/routes/storyCategoryRoutes");
const settingsRoutes = require("./web/routes/settingsRoutes");

// ======================================
// Mobile App (Kahaniland) Routes
// ======================================
const appUserRoutes = require("./mobile/routes/appUserRoutes");
const classRoutes = require("./mobile/routes/classRoutes");
const quizRoutes = require("./mobile/routes/quizRoutes");
const subscriptionRoutes = require("./mobile/routes/subscriptionRoutes");
const lessonProgressRoutes = require("./mobile/routes/lessonProgressRoutes");
const SubscriptionController = require("./mobile/controllers/subscriptionController");
const gameRoutes = require("./mobile/routes/gameRoutes");
const notificationRoutes = require("./mobile/routes/notificationRoutes");
const rewardRoutes = require("./mobile/routes/rewardRoutes");
const familyRoutes = require("./mobile/routes/familyRoutes");
const { initializeSchema } = require("./config/initSchema");
const { authMiddleware } = require("./middleware/authMiddleware");

// User Model
const UserModel = require("./web/models/User");

const app = express();

// ======================================
// Security Headers (Helmet)
// ======================================
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
        contentSecurityPolicy: false, // Disabled on API to allow media/iframes embedding
    })
);

// ======================================
// Ensure Upload Directory Exists
// ======================================
const uploadDir = path.join(env.STORAGE.path, "stories");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log("📁 Upload directory created:", uploadDir);
}
const avatarUploadDir = path.join(env.STORAGE.path, "avatars");
if (!fs.existsSync(avatarUploadDir)) {
    fs.mkdirSync(avatarUploadDir, { recursive: true });
    console.log("📁 Avatar directory created:", avatarUploadDir);
}

// ======================================
// Middlewares
// ======================================

// Enable HTTP response compression (gzip / deflate) for speed
app.use(compression());

// Clean allowed origins array (supporting local frontend and production domains)
const defaultAllowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5000",
    "http://127.0.0.1:5000",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://kahani-delta.vercel.app",
    "https://kahani-dwxa.onrender.com",
    "https://kahani.sanatanagri.com",
    "https://www.kahani.sanatanagri.com",
    "https://kahaniland-1.onrender.com",
];

const envOrigins = Array.isArray(env.SECURITY.corsOrigin)
    ? env.SECURITY.corsOrigin
    : String(env.SECURITY.corsOrigin || "")
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean);

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...envOrigins]));

const isAllowedVercelOrigin = (originUrl) => {
    try {
        const parsed = new URL(originUrl);
        return parsed.protocol === "https:" && parsed.hostname.endsWith(".vercel.app");
    } catch {
        return false;
    }
};

const corsOptions = {
    origin(origin, callback) {
        // Native mobile apps, Postman, curl and same-origin requests do not send an Origin header
        if (!origin) {
            return callback(null, true);
        }

        const isAllowed =
            (allowedOrigins.includes("*") && !env.SECURITY.corsCredentials) ||
            allowedOrigins.includes(origin) ||
            allowedOrigins.some((allowed) => {
                try {
                    return new URL(origin).hostname === new URL(allowed).hostname;
                } catch {
                    return false;
                }
            }) ||
            isAllowedVercelOrigin(origin) ||
            (env.IS_DEV && (
                origin.includes("localhost") ||
                origin.includes("127.0.0.1") ||
                origin.startsWith("http://192.168.") ||
                origin.startsWith("http://10.")
            ));

        if (isAllowed) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: env.SECURITY.corsCredentials,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept", "X-Requested-With"],
    optionsSuccessStatus: 204,
};

// Single centralized CORS middleware (handles all HTTP verbs including OPTIONS preflights)
app.use(cors(corsOptions));

// Increase limit for file uploads
app.use(express.json({ limit: "50mb" }));
app.use(
    express.urlencoded({
        extended: true,
        limit: "50mb",
    })
);

// ======================================
// Serve Static Files with 7-Day Caching
// ======================================
if (express.static && express.static.mime && express.static.mime.define) {
    express.static.mime.define({
        "image/avif": ["avif"],
    });
}

const staticServeOptions = {
    maxAge: "7d",
    immutable: true,
    setHeaders: (res, filePath) => {
        if (filePath && filePath.endsWith(".avif")) {
            res.setHeader("Content-Type", "image/avif");
        }
        res.setHeader("Access-Control-Allow-Origin", "*");
    },
};
app.use("/uploads", express.static(env.STORAGE.path, staticServeOptions));
app.use("/api/uploads", express.static(env.STORAGE.path, staticServeOptions));

// ======================================
// Initialize Default Admin (Safely on DB Connection)
// ======================================
if (typeof db.onConnect === "function") {
    db.onConnect(() => {
        initializeSchema().catch((err) => {
            console.warn("ℹ️ Schema initialization note:", err.message);
        });
        UserModel.initializeAdmin().catch((err) => {
            console.warn("ℹ️ Default admin initialization skipped:", err.message);
        });
    });
} else {
    UserModel.initializeAdmin().catch((err) => {
        console.warn("ℹ️ Default admin initialization skipped (Database offline or not yet reachable):", err.message);
    });
}

// ======================================
// API Routes
// ======================================

// ======================================
// Lightweight Rate Limiter (Auth & Public Forms)
// ======================================
const createRateLimiter = (windowMs = 15 * 60 * 1000, maxRequests = 100) => {
    const hits = new Map();
    return (req, res, next) => {
        if (env.IS_TEST) return next();
        const key = req.ip || req.headers["x-forwarded-for"] || "unknown";
        const now = Date.now();
        const entry = hits.get(key);
        if (!entry || now > entry.resetAt) {
            hits.set(key, { count: 1, resetAt: now + windowMs });
            return next();
        }
        entry.count += 1;
        if (entry.count > maxRequests) {
            return res.status(429).json({
                success: false,
                code: "RATE_LIMITED",
                message: "Too many requests. Please try again shortly.",
            });
        }
        return next();
    };
};

const authRateLimiter = createRateLimiter(15 * 60 * 1000, 120);

// Authentication
app.use("/api/auth", authRateLimiter, authRoutes);
app.use("/api/app-users/login", authRateLimiter);
app.use("/api/app-users/register", authRateLimiter);

// Users
app.use("/api/users", userRoutes);

// Stories
app.use("/api/stories", storyRoutes);

// Videos
app.use("/api/videos", videoRoutes);

// Newsletters
app.use("/api/newsletters", newsletterRoutes);
app.use("/api/newsletter", newsletterRoutes);

// Contacts
app.use("/api/contacts", contactRoutes);
app.use("/api/contact", contactRoutes);

// Upload
app.use("/api", uploadRoutes);

// Classes & Subjects
app.use("/api/classes", classRoutes);

// Quizzes & Progress
app.use("/api/quizzes", quizRoutes);

// Mobile App Users (Separated from Web Users)
app.use("/api/app-users", appUserRoutes);

// Mini-Games Progress & Scores Sync
app.use("/api/games", gameRoutes);

// Live In-App Notifications
app.use("/api/notifications", notificationRoutes);

// Rewards & Daily Streaks Wallet
app.use("/api/rewards", rewardRoutes);

// Multi-Child & Family Profiles
app.use("/api/family", familyRoutes);

// Subscriptions & Plans
app.use("/api/subscriptions", subscriptionRoutes);

// User Subscriptions & Authorized Content
app.get("/api/my-subscriptions", authMiddleware, SubscriptionController.getMySubscriptions);
app.get("/api/my-content", authMiddleware, SubscriptionController.getMyContent);

// Lesson Progress & Completion (Nursery to Class 5)
app.use("/api/lesson-progress", lessonProgressRoutes);

// Admin & Overview
app.use("/api/admin", adminRoutes);

// Story Categories
app.use("/api/story-categories", storyCategoryRoutes);

// System Settings
app.use("/api/settings", settingsRoutes);

// Real-Time Content Synchronization (SSE & Version Poll)
app.get("/api/content-events", sseHandler);
app.get("/api/content-version", versionHandler);

// ======================================
// Health Check (Supports both /health and /api/health)
// ======================================
const healthCheckHandler = async (req, res) => {
    let dbStatus = db.isConnected ? "connected" : "disconnected";
    if (typeof db.promise === "function") {
        try {
            await db.promise().query("SELECT 1");
            dbStatus = "connected";
        } catch (_) {
            dbStatus = "disconnected";
        }
    }
    res.status(200).json({
        success: true,
        status: "OK",
        environment: env.NODE_ENV,
        database: dbStatus,
    });
};

app.get("/health", healthCheckHandler);
app.get("/api/health", healthCheckHandler);

// ======================================
// 404 Handler
// ======================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
        path: req.originalUrl,
    });
});

// ======================================
// Global Error Handler
// ======================================
app.use(errorHandler);

module.exports = app;
