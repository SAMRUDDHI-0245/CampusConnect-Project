const express = require("express");

const authenticate = require("../middleware/authMiddleware");

const {
    applyToOpportunity,
    getMyApplications,
    getOpportunityApplications,
    updateApplicationStatus
} = require("../controller/applicationController");

const router = express.Router();


// APPLY TO OPPORTUNITY

router.post(
    "/:opportunityId",
    authenticate,
    applyToOpportunity
);


// GET MY APPLICATIONS

router.get(
    "/my",
    authenticate,
    getMyApplications
);


// GET APPLICATIONS FOR MY OPPORTUNITY

router.get(
    "/opportunity/:opportunityId",
    authenticate,
    getOpportunityApplications
);


// ACCEPT / REJECT APPLICATION

router.patch(
    "/:id",
    authenticate,
    updateApplicationStatus
);


module.exports = router;