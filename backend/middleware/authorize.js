const mongoose = require("mongoose");
const Opportunity = require("../models/Opportunity");

const authorizeOpportunityOwner = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        const opportunity = await Opportunity.findById(id).select("created_by");

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        if (opportunity.created_by.toString() !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to perform this action"
            });
        }

        next();

    } catch (error) {
        console.error("Authorization error:", error);

        res.status(500).json({
            success: false,
            message: "Authorization check failed"
        });
    }
};

const authorizeRole = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user || !req.user.role) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource"
            });
        }

        next();
    };
};
module.exports = {
    authorizeOpportunityOwner,
    authorizeRole
};