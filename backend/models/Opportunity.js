const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema(
    {
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
            type: String,
            required: true,
            maxlength: 200
        },
        description: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ["PROJECT", "TEAM", "EVENT", "OTHER"],
            default: "OTHER",
            required: true
        },
        deadline: Date
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

module.exports = mongoose.model("Opportunity", opportunitySchema);
