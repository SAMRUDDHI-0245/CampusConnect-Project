const express = require("express");

const authenticate = require("../middleware/authMiddleware");

const {
    authorizeRole
} = require("../middleware/authorize");

const router = express.Router();

router.get(
    "/dashboard",
    authenticate,
    authorizeRole("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome to the Admin Dashboard",
            user: req.user
        });
    }
);

module.exports = router;