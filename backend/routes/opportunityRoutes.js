const express = require("express");

const {
    getOpportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity
} = require("../controller/opportunityController");

const authenticate = require("../middleware/authMiddleware");

const {
    authorizeOpportunityOwner
} = require("../middleware/authorize");

const router = express.Router();


// ==========================================
// PUBLIC ROUTE
// ==========================================

router.get("/", getOpportunities);


// ==========================================
// PROTECTED ROUTE - CREATE
// ==========================================

router.post(
    "/",
    authenticate,
    createOpportunity
);


// ==========================================
// PROTECTED ROUTE - UPDATE
// ==========================================

router.patch(
    "/:id",
    authenticate,
    authorizeOpportunityOwner,
    updateOpportunity
);


// ==========================================
// PROTECTED ROUTE - DELETE
// ==========================================

router.delete(
    "/:id",
    authenticate,
    authorizeOpportunityOwner,
    deleteOpportunity
);


module.exports = router;