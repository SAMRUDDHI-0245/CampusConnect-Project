const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const User = require("../models/User");
const { getProfile, updateProfile } = require("../controller/profileController");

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
    const originalFindById = User.findById;
    t.after(() => {
        User.findById = originalFindById;
    });
};

const makeUser = (id = new mongoose.Types.ObjectId()) => ({
    _id: id,
    name: "Student",
    email: "student@example.test",
    password_hash: "do-not-return",
    role: "STUDENT",
    bio: "Hello",
    branch: "CS",
    year: 2,
    created_at: new Date("2026-01-01T00:00:00.000Z"),
    updated_at: new Date("2026-01-02T00:00:00.000Z"),
    save: async function () {
        return this;
    }
});

test("profile retrieval returns expected fields without password_hash", async (t) => {
    restoreFindById(t);
    const id = new mongoose.Types.ObjectId();
    User.findById = async () => makeUser(id);

    const res = createResponse();
    await getProfile({ user: { id: id.toString() } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.id, id.toString());
    assert.equal(res.body.data.email, "student@example.test");
    assert.equal(Object.hasOwn(res.body.data, "password_hash"), false);
});

test("profile retrieval rejects malformed user IDs before querying", async (t) => {
    restoreFindById(t);
    User.findById = async () => assert.fail("must not query malformed ID");

    const res = createResponse();
    await getProfile({ user: { id: "invalid" } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, "Invalid user ID");
});

test("profile update saves allowed fields and omits password_hash", async (t) => {
    restoreFindById(t);
    const id = new mongoose.Types.ObjectId();
    const user = makeUser(id);
    let saved = false;
    user.save = async function () {
        saved = true;
        return this;
    };
    User.findById = async () => user;

    const res = createResponse();
    await updateProfile({
        user: { id: id.toString() },
        body: { name: "Updated Student", bio: "Updated bio" }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.message, "Profile updated successfully");
    assert.equal(saved, true);
    assert.equal(user.name, "Updated Student");
    assert.equal(user.bio, "Updated bio");
    assert.equal(Object.hasOwn(res.body.data, "password_hash"), false);
});

test("profile update maps Mongoose validation errors to 400", async (t) => {
    restoreFindById(t);
    const id = new mongoose.Types.ObjectId();
    const user = makeUser(id);
    user.save = async () => {
        const error = new Error("year: must be in range");
        error.name = "ValidationError";
        throw error;
    };
    User.findById = async () => user;

    const res = createResponse();
    await updateProfile({
        user: { id: id.toString() },
        body: { year: 5 }
    }, res);

    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /year/);
});

test("profile update returns 404 when the user does not exist", async (t) => {
    restoreFindById(t);
    User.findById = async () => null;

    const res = createResponse();
    await updateProfile({
        user: { id: new mongoose.Types.ObjectId().toString() },
        body: { name: "Updated Student" }
    }, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, "User not found");
});
