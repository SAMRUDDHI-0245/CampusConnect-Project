const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const Opportunity = require("../models/Opportunity");
const User = require("../models/User");
const {
    getOpportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity
} = require("../controller/opportunityController");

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
        find: Opportunity.find,
        create: Opportunity.create,
        findById: Opportunity.findById,
        userExists: User.exists
    };
    t.after(() => {
        Opportunity.find = originals.find;
        Opportunity.create = originals.create;
        Opportunity.findById = originals.findById;
        User.exists = originals.userExists;
    });
};

const makeOpportunity = (id, ownerId) => ({
    _id: id,
    created_by: ownerId,
    title: "Campus project",
    description: "Build a project",
    type: "PROJECT",
    deadline: null,
    created_at: new Date("2026-01-01T00:00:00.000Z"),
    updated_at: new Date("2026-01-02T00:00:00.000Z"),
    save: async function () {
        return this;
    },
    deleteOne: async function () {
        this.deleted = true;
    }
});

test("opportunity listing sorts newest first and serializes frontend fields", async (t) => {
    restoreMethods(t);
    const ownerId = new mongoose.Types.ObjectId();
    const opportunity = makeOpportunity(new mongoose.Types.ObjectId(), ownerId);
    let sortCriteria;
    Opportunity.find = () => ({
        sort(criteria) {
            sortCriteria = criteria;
            return Promise.resolve([opportunity]);
        }
    });

    const res = createResponse();
    await getOpportunities({}, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(sortCriteria, { created_at: -1 });
    assert.equal(res.body.data[0].id, opportunity._id.toString());
    assert.equal(res.body.data[0].created_by, ownerId.toString());
    assert.equal(res.body.data[0].title, opportunity.title);
    assert.equal(res.body.data[0].deadline, null);
});

test("opportunity creation stores authenticated owner and returns expected fields", async (t) => {
    restoreMethods(t);
    const ownerId = new mongoose.Types.ObjectId();
    let createData;
    User.exists = async () => true;
    Opportunity.create = async (data) => {
        createData = data;
        return makeOpportunity(new mongoose.Types.ObjectId(), data.created_by);
    };

    const res = createResponse();
    await createOpportunity({
        user: { id: ownerId.toString() },
        body: {
            title: "Campus project",
            description: "Build a project",
            type: "PROJECT"
        }
    }, res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.message, "Opportunity created successfully");
    assert.equal(createData.created_by, ownerId.toString());
    assert.equal(res.body.data.created_by, ownerId.toString());
});

test("opportunity creation rejects invalid owner IDs and invalid schema values", async (t) => {
    restoreMethods(t);
    User.exists = async () => true;
    Opportunity.create = async () => assert.fail("invalid owner must not create");

    const invalidOwnerResponse = createResponse();
    await createOpportunity({
        user: { id: "bad-id" },
        body: { title: "Project", description: "Details", type: "PROJECT" }
    }, invalidOwnerResponse);
    assert.equal(invalidOwnerResponse.statusCode, 400);

    const ownerId = new mongoose.Types.ObjectId();
    let res = createResponse();
    Opportunity.create = async () => {
        const error = new Error("type is not allowed");
        error.name = "ValidationError";
        throw error;
    };
    await createOpportunity({
        user: { id: ownerId.toString() },
        body: { title: "Project", description: "Details", type: "INVALID" }
    }, res);
    assert.equal(res.statusCode, 400);
});

test("opportunity update saves changes for owner and rejects non-owner access", async (t) => {
    restoreMethods(t);
    const id = new mongoose.Types.ObjectId();
    const ownerId = new mongoose.Types.ObjectId();
    const opportunity = makeOpportunity(id, ownerId);
    Opportunity.findById = async () => opportunity;

    let res = createResponse();
    await updateOpportunity({
        params: { id: id.toString() },
        user: { id: ownerId.toString() },
        body: { title: "Updated title" }
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.title, "Updated title");

    res = createResponse();
    await updateOpportunity({
        params: { id: id.toString() },
        user: { id: new mongoose.Types.ObjectId().toString() },
        body: { title: "Intruder change" }
    }, res);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.message, "You are not allowed to perform this action");
});

test("opportunity update rejects malformed IDs and returns 404 for missing records", async (t) => {
    restoreMethods(t);
    Opportunity.findById = async () => null;
    const userId = new mongoose.Types.ObjectId().toString();

    let res = createResponse();
    await updateOpportunity({
        params: { id: "invalid" },
        user: { id: userId },
        body: { title: "New title" }
    }, res);
    assert.equal(res.statusCode, 400);

    res = createResponse();
    await updateOpportunity({
        params: { id: new mongoose.Types.ObjectId().toString() },
        user: { id: userId },
        body: { title: "New title" }
    }, res);
    assert.equal(res.statusCode, 404);
});

test("opportunity deletion checks ownership and returns deleted id and title", async (t) => {
    restoreMethods(t);
    const id = new mongoose.Types.ObjectId();
    const ownerId = new mongoose.Types.ObjectId();
    const opportunity = makeOpportunity(id, ownerId);
    Opportunity.findById = async () => opportunity;

    let res = createResponse();
    await deleteOpportunity({
        params: { id: id.toString() },
        user: { id: new mongoose.Types.ObjectId().toString() }
    }, res);
    assert.equal(res.statusCode, 403);
    assert.equal(opportunity.deleted, undefined);

    res = createResponse();
    await deleteOpportunity({
        params: { id: id.toString() },
        user: { id: ownerId.toString() }
    }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, { id: id.toString(), title: "Campus project" });
    assert.equal(opportunity.deleted, true);
});
