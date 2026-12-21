const express = require("express");

const authenticate = require("../middleware/authMiddleware");

const {
    getProfile,
    updateProfile
} = require("../controller/profileController");

const router = express.Router();


// Get logged-in user's profile
router.get(
    "/",
    authenticate,
    getProfile
);


// Update logged-in user's profile
router.patch(
    "/",
    authenticate,
    updateProfile
);


module.exports = router;