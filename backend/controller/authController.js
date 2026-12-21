const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const MAX_BCRYPT_PASSWORD_BYTES = 72;
const dummyPasswordHash = bcrypt.hash("CampusConnect dummy login password", 10);

const register = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            branch,
            year
        } = req.body;

        // 1. Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Email must be a valid string"
            });
        }

        if (
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > MAX_BCRYPT_PASSWORD_BYTES
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must be 72 bytes or fewer"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email: normalizedEmail,
            password_hash: passwordHash,
            branch: branch || null,
            year: year === undefined ? undefined : year
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio ?? null,
                branch: user.branch ?? null,
                year: user.year ?? null,
                created_at: user.created_at
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};
// login verification
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Email must be a valid string"
            });
        }

        if (
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > MAX_BCRYPT_PASSWORD_BYTES
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        const passwordHash = user ? user.password_hash : await dummyPasswordHash;
        const passwordMatch = await bcrypt.compare(password, passwordHash);

        if (!user || !passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const userId = user._id.toString();
        const token = jwt.sign(
            {
                id: userId,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        // 6. Send response
        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            data: {
                id: userId,
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio ?? null,
                branch: user.branch ?? null,
                year: user.year ?? null
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};
module.exports = {
    register,
    login
};