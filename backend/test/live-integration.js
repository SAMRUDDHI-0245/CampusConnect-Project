require("dotenv").config({ path: require("node:path").join(__dirname, "..", ".env") });

const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Opportunity = require("../models/Opportunity");
const Application = require("../models/Application");

const baseUrl = process.env.API_URL || "http://localhost:3000";
const runId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const password = `Campus-${runId}-Password`;
const temporaryEmails = {
    owner: `live-owner-${runId}@example.test`,
    applicant: `live-applicant-${runId}@example.test`,
    other: `live-other-${runId}@example.test`,
    admin: `live-admin-${runId}@example.test`
};
const createdUserIds = [];
let createdOpportunityId;

const request = async (path, { method = "GET", token, body } = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
            ...(body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    });
    const text = await response.text();
    let data;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        throw new Error(`Expected JSON from ${method} ${path}; received HTTP ${response.status}`);
    }
    return { status: response.status, data };
};

const logResult = (name, status, expected) => {
    console.log(`${name}: HTTP ${status}${expected ? ` (expected ${expected})` : ""}`);
};

const assertResponse = (name, result, expectedStatus) => {
    logResult(name, result.status, expectedStatus);
    assert.equal(result.status, expectedStatus, `${name} returned unexpected status`);
};

const register = async (email, name) => {
    const result = await request("/api/auth/register", {
        method: "POST",
        body: { name, email, password, branch: "Integration Testing", year: 2 }
    });
    assertResponse(`Register ${name}`, result, 201);
    assert.equal(Object.hasOwn(result.data.data, "password_hash"), false);
    createdUserIds.push(result.data.data.id);
    return result.data.data;
};

const login = async (email) => {
    const result = await request("/api/auth/login", {
        method: "POST",
        body: { email, password }
    });
    assertResponse(`Login ${email === temporaryEmails.admin ? "admin" : "test user"}`, result, 200);
    assert.ok(result.data.token);
    assert.equal(Object.hasOwn(result.data.data, "password_hash"), false);
    return result.data.token;
};

const cleanup = async () => {
    if (createdOpportunityId) {
        await Application.deleteMany({ opportunity_id: createdOpportunityId });
        await Opportunity.deleteOne({ _id: createdOpportunityId });
    }
    if (createdUserIds.length > 0) {
        await Application.deleteMany({ applicant_id: { $in: createdUserIds } });
        await User.deleteMany({ _id: { $in: createdUserIds } });
    }
    await User.deleteMany({ email: { $in: Object.values(temporaryEmails) } });
};

const run = async () => {
    await connectDB();
    try {
        const owner = await register(temporaryEmails.owner, "Live Integration Owner");
        const applicant = await register(temporaryEmails.applicant, "Live Integration Applicant");
        const other = await register(temporaryEmails.other, "Live Integration Other");

        const duplicate = await request("/api/auth/register", {
            method: "POST",
            body: { name: "Duplicate", email: temporaryEmails.owner, password }
        });
        assertResponse("Reject duplicate registration", duplicate, 409);

        const ownerToken = await login(temporaryEmails.owner);
        const applicantToken = await login(temporaryEmails.applicant);
        const otherToken = await login(temporaryEmails.other);

        const profile = await request("/api/profile", { token: ownerToken });
        assertResponse("Retrieve profile", profile, 200);
        assert.equal(profile.data.data.id, owner.id);
        assert.equal(Object.hasOwn(profile.data.data, "password_hash"), false);

        const updatedProfile = await request("/api/profile", {
            method: "PATCH",
            token: ownerToken,
            body: { bio: "MongoDB live integration profile", branch: "Verified" }
        });
        assertResponse("Update profile", updatedProfile, 200);
        const persistedProfile = await User.findById(owner.id).lean();
        assert.equal(persistedProfile.bio, "MongoDB live integration profile");
        assert.equal(persistedProfile.branch, "Verified");
        console.log("Profile persistence: verified in MongoDB");

        const createdOpportunity = await request("/api/opportunities", {
            method: "POST",
            token: ownerToken,
            body: {
                title: `Live integration opportunity ${runId}`,
                description: "Temporary integration test record",
                type: "PROJECT"
            }
        });
        assertResponse("Create opportunity", createdOpportunity, 201);
        createdOpportunityId = createdOpportunity.data.data.id;
        const listed = await request("/api/opportunities");
        assertResponse("List opportunities", listed, 200);
        const listedOpportunity = listed.data.data.find(({ id }) => id === createdOpportunityId);
        assert.ok(listedOpportunity);
        assert.deepEqual(
            Object.keys(listedOpportunity).sort(),
            ["created_at", "created_by", "deadline", "description", "id", "title", "type", "updated_at"].sort()
        );
        const updatedOpportunity = await request(`/api/opportunities/${createdOpportunityId}`, {
            method: "PATCH",
            token: ownerToken,
            body: { title: `Updated live opportunity ${runId}` }
        });
        assertResponse("Update opportunity", updatedOpportunity, 200);

        const application = await request(`/api/applications/${createdOpportunityId}`, {
            method: "POST",
            token: applicantToken,
            body: {}
        });
        assertResponse("Submit application", application, 201);
        const applicationId = application.data.data.id;
        const storedApplication = await Application.findById(applicationId).lean();
        assert.ok(storedApplication);
        console.log("Application persistence: verified in MongoDB");

        const duplicateApplication = await request(`/api/applications/${createdOpportunityId}`, {
            method: "POST",
            token: applicantToken,
            body: {}
        });
        assertResponse("Reject duplicate application", duplicateApplication, 409);

        const myApplications = await request("/api/applications/my", { token: applicantToken });
        assertResponse("Retrieve my applications", myApplications, 200);
        assert.equal(myApplications.data.data[0].opportunity_id, createdOpportunityId);

        const applicants = await request(`/api/applications/opportunity/${createdOpportunityId}`, {
            token: ownerToken
        });
        assertResponse("Owner retrieves applicants", applicants, 200);
        assert.equal(applicants.data.data[0].applicant_id, applicant.id);
        assert.equal(Object.hasOwn(applicants.data.data[0], "password_hash"), false);

        const deniedApplicants = await request(`/api/applications/opportunity/${createdOpportunityId}`, {
            token: otherToken
        });
        assertResponse("Deny unauthorized applicant access", deniedApplicants, 403);

        const statusUpdate = await request(`/api/applications/${applicationId}`, {
            method: "PATCH",
            token: ownerToken,
            body: { status: "ACCEPTED" }
        });
        assertResponse("Owner updates application status", statusUpdate, 200);
        const persistedApplication = await Application.findById(applicationId).lean();
        assert.equal(persistedApplication.status, "ACCEPTED");
        console.log("Application status persistence: verified in MongoDB");

        const studentAdminAccess = await request("/api/admin/dashboard", { token: ownerToken });
        assertResponse("Deny student admin access", studentAdminAccess, 403);

        const adminPasswordHash = await bcrypt.hash(password, 10);
        const admin = await User.create({
            name: "Live Integration Admin",
            email: temporaryEmails.admin,
            password_hash: adminPasswordHash,
            role: "ADMIN"
        });
        createdUserIds.push(admin._id.toString());
        const adminToken = await login(temporaryEmails.admin);
        const adminAccess = await request("/api/admin/dashboard", { token: adminToken });
        assertResponse("Allow admin dashboard access", adminAccess, 200);

        const deleted = await request(`/api/opportunities/${createdOpportunityId}`, {
            method: "DELETE",
            token: ownerToken
        });
        assertResponse("Delete opportunity", deleted, 200);
        createdOpportunityId = undefined;
        assert.equal(await Opportunity.exists({ _id: createdOpportunity.data.data.id }), null);
        console.log("Opportunity deletion: verified in MongoDB");
    } finally {
        await cleanup();
        const remainingUsers = await User.countDocuments({
            email: { $in: Object.values(temporaryEmails) }
        });
        const remainingOpportunities = createdOpportunityId
            ? await Opportunity.countDocuments({ _id: createdOpportunityId })
            : 0;
        assert.equal(remainingUsers, 0, "Temporary user cleanup was incomplete");
        assert.equal(remainingOpportunities, 0, "Temporary opportunity cleanup was incomplete");
        console.log("Temporary account, opportunity, and application cleanup: verified");
        await mongoose.disconnect();
    }
};

run().catch((error) => {
    console.error("Live integration failed:", error.message);
    process.exitCode = 1;
});
