const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const app = express();

app.disable("x-powered-by");

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(helmet());

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        callback(new Error("Origin not allowed by CORS"));
    }
}));

app.use(express.json({ limit: "100kb" }));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again later."
    }
});

const authRoutes = require("./routes/auth");
app.use("/api/auth", authLimiter, authRoutes);

const tripRoutes = require("./routes/trips");
app.use("/api/trips", tripRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Escape Engine API is running"
    });
});

app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? "success" : "unavailable",
        database: connected ? "Connected" : "Not connected"
    });
});

const PORT = process.env.PORT || 5000;

if (
    !process.env.DB_USERNAME ||
    !process.env.DB_PASSWORD ||
    !process.env.JWT_SECRET
) {
    console.error("Required environment variables are missing");
    process.exit(1);
}

const username = encodeURIComponent(process.env.DB_USERNAME);
const password = encodeURIComponent(process.env.DB_PASSWORD);

const uri = `mongodb+srv://${username}:${password}@escapeengine.kfw60hl.mongodb.net/`;

mongoose.connect(uri, {
    dbName: "escapeengine"
})
.then(() => {
    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
        console.log(`Escape Engine backend running on port ${PORT}`);
    });
})
.catch((error) => {
    console.error("MongoDB error:", error.message);
    process.exit(1);
});