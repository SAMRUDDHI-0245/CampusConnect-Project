const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
    {
        sender_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        receiver_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"],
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

connectionRequestSchema.pre("validate", function () {
    if (
        this.sender_id &&
        this.receiver_id &&
        this.sender_id.equals(this.receiver_id)
    ) {
        this.invalidate("receiver_id", "A user cannot connect to themselves");
    }
});

module.exports = mongoose.model("ConnectionRequest", connectionRequestSchema);
