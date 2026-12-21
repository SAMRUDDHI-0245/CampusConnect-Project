const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        maxlength: 100,
        unique: true
    }
});

module.exports = mongoose.model("Skill", skillSchema);
