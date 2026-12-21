const mongoose = require("mongoose");
const Opportunity = require("../models/Opportunity");
const User = require("../models/User");

const serializeOpportunity = (opportunity) => ({
    id: opportunity._id.toString(),
    created_by: opportunity.created_by.toString(),
    title: opportunity.title,
    description: opportunity.description,
    type: opportunity.type,
    deadline: opportunity.deadline ?? null,
    created_at: opportunity.created_at,
    updated_at: opportunity.updated_at
});

const isValidObjectId = (id) => mongoose.isObjectIdOrHexString(id);

const getOpportunities = async (req, res) => {
    try {
        const opportunities = await Opportunity.find({})
            .sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            data: opportunities.map(serializeOpportunity)
        });
    } catch (error) {
        console.error("Error fetching opportunities:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch opportunities"
        });
    }
};

const createOpportunity = async (req, res) => {
    try {
        const { title, description, type, deadline } = req.body;
        const created_by = req.user.id;

        if (!title || !description || !type) {
            return res.status(400).json({
                success: false,
                message: "Title, description and type are required"
            });
        }

        if (!isValidObjectId(created_by)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const creatorExists = await User.exists({ _id: created_by });

        if (!creatorExists) {
            return res.status(400).json({
                success: false,
                message: "Opportunity creator not found"
            });
        }

        const opportunity = await Opportunity.create({
            created_by,
            title,
            description,
            type,
            deadline: deadline || null
        });

        res.status(201).json({
            success: true,
            message: "Opportunity created successfully",
            data: serializeOpportunity(opportunity)
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error creating opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create opportunity"
        });
    }
};

const updateOpportunity = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, type, deadline } = req.body;
        const userId = req.user.id;

        if (!title && !description && !type && !deadline) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required for update"
            });
        }

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        if (!isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const opportunity = await Opportunity.findById(id);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        if (opportunity.created_by.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to perform this action"
            });
        }

        if (title) opportunity.title = title;
        if (description) opportunity.description = description;
        if (type) opportunity.type = type;
        if (deadline) opportunity.deadline = deadline;

        await opportunity.save();

        res.status(200).json({
            success: true,
            message: "Opportunity updated successfully",
            data: serializeOpportunity(opportunity)
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error updating opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update opportunity"
        });
    }
};

const deleteOpportunity = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        if (!isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const opportunity = await Opportunity.findById(id);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        if (opportunity.created_by.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to perform this action"
            });
        }

        await opportunity.deleteOne();

        res.status(200).json({
            success: true,
            message: "Opportunity deleted successfully",
            data: {
                id: opportunity._id.toString(),
                title: opportunity.title
            }
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error deleting opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete opportunity"
        });
    }
};

module.exports = {
    getOpportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity
};
