const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        opportunity_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Opportunity",
            required: true
        },
        applicant_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["PENDING", "ACCEPTED", "REJECTED", "WITHDRAWN"],
            default: "PENDING",
            required: true
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

applicationSchema.index(
    { opportunity_id: 1, applicant_id: 1 },
    { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);
