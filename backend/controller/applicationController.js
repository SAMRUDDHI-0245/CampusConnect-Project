const mongoose = require("mongoose");
const Application = require("../models/Application");
const Opportunity = require("../models/Opportunity");

const isValidObjectId = (id) => mongoose.isObjectIdOrHexString(id);

const serializeReferenceId = (reference) =>
    (reference?._id || reference).toString();

const serializeApplication = (application) => ({
    id: application._id.toString(),
    opportunity_id: serializeReferenceId(application.opportunity_id),
    applicant_id: serializeReferenceId(application.applicant_id),
    status: application.status,
    created_at: application.created_at,
    updated_at: application.updated_at
});

const applyToOpportunity = async (req, res) => {
    try {
        const { opportunityId } = req.params;
        const applicantId = req.user.id;

        if (!isValidObjectId(opportunityId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        if (!isValidObjectId(applicantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const opportunity = await Opportunity.findById(opportunityId);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        if (opportunity.created_by.toString() === applicantId) {
            return res.status(400).json({
                success: false,
                message: "You cannot apply to your own opportunity"
            });
        }

        const existingApplication = await Application.findOne({
            opportunity_id: opportunityId,
            applicant_id: applicantId
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied to this opportunity"
            });
        }

        const application = await Application.create({
            opportunity_id: opportunityId,
            applicant_id: applicantId,
            status: "PENDING"
        });

        res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            data: serializeApplication(application)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already applied to this opportunity"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error applying to opportunity:", error);

        res.status(500).json({
            success: false,
            message: "Failed to submit application"
        });
    }
};

const getMyApplications = async (req, res) => {
    try {
        const applicantId = req.user.id;

        if (!isValidObjectId(applicantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const applications = await Application.find({ applicant_id: applicantId })
            .sort({ created_at: -1 })
            .populate("opportunity_id", "_id title description type deadline");

        res.status(200).json({
            success: true,
            data: applications.filter((application) => application.opportunity_id).map((application) => ({
                ...serializeApplication(application),
                title: application.opportunity_id.title,
                description: application.opportunity_id.description,
                type: application.opportunity_id.type,
                deadline: application.opportunity_id.deadline ?? null
            }))
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error fetching applications:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};

const getOpportunityApplications = async (req, res) => {
    try {
        const { opportunityId } = req.params;
        const userId = req.user.id;

        if (!isValidObjectId(opportunityId)) {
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

        const opportunity = await Opportunity.findById(opportunityId);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        if (opportunity.created_by.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view these applications"
            });
        }

        const applications = await Application.find({
            opportunity_id: opportunityId
        })
            .sort({ created_at: -1 })
            .populate("applicant_id", "_id name email branch year");

        res.status(200).json({
            success: true,
            data: applications.filter((application) => application.applicant_id).map((application) => ({
                ...serializeApplication(application),
                applicant_name: application.applicant_id.name,
                applicant_email: application.applicant_id.email,
                applicant_branch: application.applicant_id.branch ?? null,
                applicant_year: application.applicant_id.year ?? null
            }))
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error fetching opportunity applications:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.id;

        if (!status || !["ACCEPTED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be ACCEPTED or REJECTED"
            });
        }

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        if (!isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const application = await Application.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        const opportunity = await Opportunity.findById(application.opportunity_id);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        if (opportunity.created_by.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this application"
            });
        }

        application.status = status;
        await application.save();

        res.status(200).json({
            success: true,
            message: `Application ${status.toLowerCase()} successfully`,
            data: serializeApplication(application)
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Error updating application:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update application"
        });
    }
};

module.exports = {
    applyToOpportunity,
    getMyApplications,
    getOpportunityApplications,
    updateApplicationStatus
};
