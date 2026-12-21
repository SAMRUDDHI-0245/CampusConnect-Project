const mongoose = require("mongoose");
const User = require("../models/User");

const serializeProfile = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio ?? null,
    branch: user.branch ?? null,
    year: user.year ?? null,
    created_at: user.created_at,
    updated_at: user.updated_at
});

const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        if (!mongoose.isObjectIdOrHexString(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            data: serializeProfile(user)
        });
    } catch (error) {
        console.error("Error fetching profile:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, bio, branch, year } = req.body;

        if (!name && !bio && !branch && !year) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required"
            });
        }

        if (!mongoose.isObjectIdOrHexString(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (name) user.name = name;
        if (bio) user.bio = bio;
        if (branch) user.branch = branch;
        if (year) user.year = year;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: serializeProfile(user)
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error updating profile:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};

module.exports = {
    getProfile,
    updateProfile
};
