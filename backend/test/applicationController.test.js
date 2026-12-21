const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Opportunity = require("../models/Opportunity");
const {
    applyToOpportunity,
    getMyApplications,
    getOpportunityApplications,
    updateApplicationStatus
} = require("../controller/applicationController");

const createResponse = () => ({
    statusCode: null,
    body: null,
    status(statusCode) {
        this.statusCode = statusCode;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

const restoreMethods = (t) => {
    const originals = {
        applicationFindOne: Application.findOne,
        applicationCreate: Application.create,
        applicationFind: Application.find,
        applicationFindById: Application.findById,
        opportunityFindById: Opportunity.findById
    };
    t.after(() => {
        Application.findOne = originals.applicationFindOne;
        Application.create = originals.applicationCreate;
        Application.find = originals.applicationFind;
        Application.findById = originals.applicationFindById;
        Opportunity.findById = originals.opportunityFindById;
    });
};

const ids = () => ({
    applicantId: new mongoose.Types.ObjectId(),
    ownerId: new mongoose.Types.ObjectId(),
    opportunityId: new mongoose.Types.ObjectId(),
    applicationId: new mongoose.Types.ObjectId()
});

const makeOpportunity = (opportunityId, ownerId) => ({
    _id: opportunityId,
    created_by: ownerId,
    title: "Campus project",
    description: "Project details",
    type: "PROJECT",
    deadline: null
});

const makeApplication = ({ applicationId, opportunityId, applicantId, status = "PENDING" }) => ({
    _id: applicationId,
    opportunity_id: opportunityId,
    applicant_id: applicantId,
    status,
    created_at: new Date("2026-01-01T00:00:00.000Z"),
    updated_at: new Date("2026-01-02T00:00:00.000Z"),
    save: async function () {
        return this;
    }
});

test("application submission creates a pending application", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    Opportunity.findById = async () => makeOpportunity(testIds.opportunityId, testIds.ownerId);
    Application.findOne = async () => null;
    Application.create = async (data) => makeApplication({
        ...testIds,
        status: data.status
    });

    const res = createResponse();
    await applyToOpportunity({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.applicantId.toString() }
    }, res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data.status, "PENDING");
    assert.equal(res.body.data.opportunity_id, testIds.opportunityId.toString());
    assert.equal(res.body.data.applicant_id, testIds.applicantId.toString());
});

test("application submission rejects duplicate applications and handles duplicate-key races", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    Opportunity.findById = async () => makeOpportunity(testIds.opportunityId, testIds.ownerId);
    Application.findOne = async () => ({ _id: testIds.applicationId });

    let res = createResponse();
    await applyToOpportunity({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.applicantId.toString() }
    }, res);
    assert.equal(res.statusCode, 409);

    Application.findOne = async () => null;
    Application.create = async () => {
        const error = new Error("duplicate key");
        error.code = 11000;
        throw error;
    };
    res = createResponse();
    await applyToOpportunity({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.applicantId.toString() }
    }, res);
    assert.equal(res.statusCode, 409);
    assert.equal(res.body.message, "You have already applied to this opportunity");
});

test("application submission validates IDs, existence, and self-application", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    Opportunity.findById = async () => null;

    let res = createResponse();
    await applyToOpportunity({
        params: { opportunityId: "invalid" },
        user: { id: testIds.applicantId.toString() }
    }, res);
    assert.equal(res.statusCode, 400);

    res = createResponse();
    await applyToOpportunity({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.applicantId.toString() }
    }, res);
    assert.equal(res.statusCode, 404);

    Opportunity.findById = async () => makeOpportunity(testIds.opportunityId, testIds.applicantId);
    res = createResponse();
    await applyToOpportunity({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.applicantId.toString() }
    }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, "You cannot apply to your own opportunity");
});

test("my applications only query the authenticated applicant and include opportunity fields", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    const application = makeApplication(testIds);
    application.opportunity_id = {
        _id: testIds.opportunityId,
        title: "Campus project",
        description: "Project details",
        type: "PROJECT",
        deadline: null
    };
    let filter;
    let sortCriteria;
    let populateFields;
    Application.find = (query) => {
        filter = query;
        return {
            sort(criteria) {
                sortCriteria = criteria;
                return {
                    populate: async (path, fields) => {
                        populateFields = [path, fields];
                        return [application];
                    }
                };
            }
        };
    };

    const res = createResponse();
    await getMyApplications({
        user: { id: testIds.applicantId.toString() }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(filter, { applicant_id: testIds.applicantId.toString() });
    assert.deepEqual(sortCriteria, { created_at: -1 });
    assert.deepEqual(populateFields, ["opportunity_id", "_id title description type deadline"]);
    assert.equal(res.body.data[0].title, "Campus project");
    assert.equal(res.body.data[0].applicant_id, testIds.applicantId.toString());
    assert.equal(res.body.data[0].opportunity_id, testIds.opportunityId.toString());
});

test("opportunity applications deny non-owners and expose applicant fields only to owner", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    const opportunity = makeOpportunity(testIds.opportunityId, testIds.ownerId);
    Opportunity.findById = async () => opportunity;

    let queryCount = 0;
    let applicantPopulateFields;
    Application.find = () => {
        queryCount++;
        return {
            sort() {
                return {
                    populate: async (path, fields) => {
                        applicantPopulateFields = [path, fields];
                        return [{
                            ...makeApplication(testIds),
                            applicant_id: {
                                _id: testIds.applicantId,
                                name: "Applicant",
                                email: "applicant@example.test",
                                branch: "CS",
                                year: 2,
                                password_hash: "sensitive"
                            }
                        }];
                    }
                };
            }
        };
    };

    let res = createResponse();
    await getOpportunityApplications({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: new mongoose.Types.ObjectId().toString() }
    }, res);
    assert.equal(res.statusCode, 403);
    assert.equal(queryCount, 0);

    res = createResponse();
    await getOpportunityApplications({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data[0].applicant_name, "Applicant");
    assert.equal(res.body.data[0].applicant_email, "applicant@example.test");
    assert.equal(res.body.data[0].applicant_id, testIds.applicantId.toString());
    assert.equal(Object.hasOwn(res.body.data[0], "password_hash"), false);
    assert.deepEqual(applicantPopulateFields, ["applicant_id", "_id name email branch year"]);
});

test("application status updates validate, require owner, and preserve response fields", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    const application = makeApplication(testIds);
    Application.findById = async () => application;
    Opportunity.findById = async () => makeOpportunity(testIds.opportunityId, testIds.ownerId);

    let res = createResponse();
    await updateApplicationStatus({
        params: { id: testIds.applicationId.toString() },
        body: { status: "PENDING" },
        user: { id: testIds.ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 400);

    res = createResponse();
    await updateApplicationStatus({
        params: { id: testIds.applicationId.toString() },
        body: { status: "ACCEPTED" },
        user: { id: new mongoose.Types.ObjectId().toString() }
    }, res);
    assert.equal(res.statusCode, 403);

    res = createResponse();
    await updateApplicationStatus({
        params: { id: testIds.applicationId.toString() },
        body: { status: "REJECTED" },
        user: { id: testIds.ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.message, "Application rejected successfully");
    assert.equal(res.body.data.status, "REJECTED");
    assert.equal(res.body.data.applicant_id, testIds.applicantId.toString());
});

test("application operations return 404 for missing records and 400 for malformed IDs", async (t) => {
    restoreMethods(t);
    const testIds = ids();
    let res = createResponse();
    await getOpportunityApplications({
        params: { opportunityId: "bad-id" },
        user: { id: testIds.ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 400);

    Opportunity.findById = async () => null;
    res = createResponse();
    await getOpportunityApplications({
        params: { opportunityId: testIds.opportunityId.toString() },
        user: { id: testIds.ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 404);

    Application.findById = async () => null;
    res = createResponse();
    await updateApplicationStatus({
        params: { id: testIds.applicationId.toString() },
        body: { status: "ACCEPTED" },
        user: { id: testIds.ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 404);
});
