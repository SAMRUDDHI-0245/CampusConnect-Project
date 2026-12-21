const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const Opportunity = require("../models/Opportunity");
const {
    authorizeOpportunityOwner,
    authorizeRole
} = require("../middleware/authorize");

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

const restoreFindById = (t) => {
    const originalFindById = Opportunity.findById;
    t.after(() => {
        Opportunity.findById = originalFindById;
    });
};

test("opportunity owner middleware rejects invalid IDs without querying", async (t) => {
    restoreFindById(t);
    Opportunity.findById = async () => assert.fail("must not query malformed ID");

    const res = createResponse();
    await authorizeOpportunityOwner({
        params: { id: "not-an-object-id" },
        user: { id: new mongoose.Types.ObjectId().toString() }
    }, res, () => assert.fail("must not authorize"));

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, "Invalid opportunity ID");
});

test("opportunity owner middleware returns 404 when opportunity is missing", async (t) => {
    restoreFindById(t);
    Opportunity.findById = () => ({
        select: async () => null
    });

    const res = createResponse();
    await authorizeOpportunityOwner({
        params: { id: new mongoose.Types.ObjectId().toString() },
        user: { id: new mongoose.Types.ObjectId().toString() }
    }, res, () => assert.fail("must not authorize"));

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, "Opportunity not found");
});

test("opportunity owner middleware denies non-owners and allows the owner", async (t) => {
    restoreFindById(t);
    const ownerId = new mongoose.Types.ObjectId();
    const opportunity = { created_by: ownerId };
    Opportunity.findById = () => ({
        select: async () => opportunity
    });

    let nextCalled = false;
    const denied = createResponse();
    await authorizeOpportunityOwner({
        params: { id: new mongoose.Types.ObjectId().toString() },
        user: { id: new mongoose.Types.ObjectId().toString() }
    }, denied, () => {
        nextCalled = true;
    });
    assert.equal(denied.statusCode, 403);
    assert.equal(nextCalled, false);

    await authorizeOpportunityOwner({
        params: { id: new mongoose.Types.ObjectId().toString() },
        user: { id: ownerId.toString() }
    }, createResponse(), () => {
        nextCalled = true;
    });
    assert.equal(nextCalled, true);
});

test("role authorization remains unchanged", () => {
    const adminOnly = authorizeRole("ADMIN");
    let res = createResponse();
    adminOnly({ user: null }, res, () => assert.fail("missing user must not pass"));
    assert.equal(res.statusCode, 401);

    res = createResponse();
    adminOnly({ user: { role: "STUDENT" } }, res, () => assert.fail("student must not pass"));
    assert.equal(res.statusCode, 403);

    let nextCalled = false;
    adminOnly({ user: { role: "ADMIN" } }, createResponse(), () => {
        nextCalled = true;
    });
    assert.equal(nextCalled, true);
});
