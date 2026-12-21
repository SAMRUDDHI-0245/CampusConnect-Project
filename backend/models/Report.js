const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
    {
        reported_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        reported_user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        opportunity_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Opportunity"
        },
        reason: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"],
            default: "PENDING",
            required: true
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: false
        }
    }
);

reportSchema.pre("validate", function () {
    const hasReportedUser = this.reported_user != null;
    const hasOpportunity = this.opportunity_id != null;

    if (hasReportedUser === hasOpportunity) {
        this.invalidate(
            "reported_user",
            "A report must target exactly one user or opportunity"
        );
    }
});

module.exports = mongoose.model("Report", reportSchema);
