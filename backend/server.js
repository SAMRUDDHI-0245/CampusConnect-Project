require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const validateEnvironment = require("./config/validateEnvironment");
const authRoutes = require("./routes/authRoutes");
const opportunityRoutes = require("./routes/opportunityRoutes");
const logger = require("./middleware/logger");
const app = express();
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://localhost:5173"
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json());
app.use(logger);
app.use("/api/auth", authRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/applications", applicationRoutes);

const PORT = process.env.PORT || 3000;




app.get("/", (req, res) => {
    res.send("Welcome to CampusConnect Backend!");
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "CampusConnect backend is running"
    });
});

app.get("/api/db-test", async (req, res) => {
    try {
        await mongoose.connection.db.admin().ping();

        res.json({
            status: "ok",
            message: "MongoDB connection is healthy"
        });

    } catch (error) {
        console.error("MongoDB health check failed:", error.message);

        res.status(500).json({
            status: "error",
            message: "MongoDB health check failed"
        });
    }
});

const startServer = async () => {
    try {
        validateEnvironment();
        await connectDB();
        app.listen(PORT, () => {
            console.log(
                `CampusConnect server running on http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error("Failed to connect to MongoDB:", error.message);
        process.exitCode = 1;
    }
};

startServer();