const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            maxlength: 100
        },
        email: {
            type: String,
            required: true,
            maxlength: 255,
            unique: true
        },
        password_hash: {
            type: String,
            required: true,
            maxlength: 255
        },
        role: {
            type: String,
            enum: ["STUDENT", "ADMIN"],
            default: "STUDENT",
            required: true
        },
        bio: String,
        branch: {
            type: String,
            maxlength: 100
        },
        year: {
            type: Number,
            min: 1,
            max: 4,
            validate: {
                validator: (value) => value == null || Number.isInteger(value),
                message: "Year must be an integer"
            }
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

module.exports = mongoose.model("User", userSchema);
