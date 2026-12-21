const assert = require("node:assert/strict");
const test = require("node:test");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { register, login } = require("../controller/authController");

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

const restoreUserMethods = (t) => {
    const originalFindOne = User.findOne;
    const originalCreate = User.create;

    t.after(() => {
        User.findOne = originalFindOne;
        User.create = originalCreate;
    });
};

test("registration creates a user with a normalized email and hashed password", async (t) => {
    restoreUserMethods(t);
    let lookup;
    let createdUser;
    User.findOne = async (filter) => {
        lookup = filter;
        return null;
    };
    User.create = async (data) => {
        createdUser = data;
        return {
            ...data,
            _id: new mongoose.Types.ObjectId(),
            role: "STUDENT",
            created_at: new Date()
        };
    };

    const res = createResponse();
    await register({
        body: {
            name: "Student",
            email: "  Student@Example.Test ",
            password: "correct horse",
            branch: "CS",
            year: 2
        }
    }, res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, "Registration successful");
    assert.deepEqual(lookup, { email: "student@example.test" });
    assert.equal(createdUser.email, "student@example.test");
    assert.equal(await bcrypt.compare("correct horse", createdUser.password_hash), true);
    assert.equal(res.body.data.email, "student@example.test");
    assert.equal(res.body.data.bio, null);
    assert.equal(res.body.data.branch, "CS");
    assert.equal(res.body.data.year, 2);
    assert.equal(Object.hasOwn(res.body.data, "password_hash"), false);
});

test("registration preserves an omitted or null academic year as optional", async (t) => {
    restoreUserMethods(t);
    const submittedYears = [];
    User.findOne = async () => null;
    User.create = async (data) => {
        submittedYears.push(data.year);
        return {
            ...data,
            _id: new mongoose.Types.ObjectId(),
            role: "STUDENT",
            created_at: new Date()
        };
    };

    for (const year of [undefined, null]) {
        const body = {
            name: "Student",
            email: `student-${submittedYears.length}@example.test`,
            password: "correct horse"
        };
        if (year !== undefined) body.year = year;

        const res = createResponse();
        await register({ body }, res);

        assert.equal(res.statusCode, 201);
        assert.equal(res.body.data.year, null);
    }

    assert.deepEqual(submittedYears, [undefined, null]);
});

test("registration rejects an existing email", async (t) => {
    restoreUserMethods(t);
    let createCalled = false;
    User.findOne = async () => ({ _id: new mongoose.Types.ObjectId() });
    User.create = async () => {
        createCalled = true;
    };

    const res = createResponse();
    await register({
        body: {
            name: "Student",
            email: "STUDENT@example.test",
            password: "correct horse"
        }
    }, res);

    assert.equal(res.statusCode, 409);
    assert.deepEqual(res.body, {
        success: false,
        message: "Email already registered"
    });
    assert.equal(createCalled, false);
});

test("registration maps a duplicate-key race to the duplicate-email response", async (t) => {
    restoreUserMethods(t);
    User.findOne = async () => null;
    User.create = async () => {
        const error = new Error("duplicate key");
        error.code = 11000;
        throw error;
    };

    const res = createResponse();
    await register({
        body: {
            name: "Student",
            email: "student@example.test",
            password: "correct horse"
        }
    }, res);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.message, "Email already registered");
});

test("registration returns a client error for Mongoose validation failures", async (t) => {
    restoreUserMethods(t);
    User.findOne = async () => null;
    User.create = async () => {
        await new User({
            name: "Student",
            email: "student@example.test",
            password_hash: "hashed-password",
            year: 5
        }).validate();
    };

    const res = createResponse();
    await register({
        body: {
            name: "Student",
            email: "student@example.test",
            password: "correct horse",
            year: 5
        }
    }, res);

    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /year/i);
});

test("registration rejects passwords over bcrypt's 72-byte limit", async (t) => {
    restoreUserMethods(t);
    User.findOne = async () => {
        assert.fail("overlong password should be rejected before database lookup");
    };

    const res = createResponse();
    await register({
        body: {
            name: "Student",
            email: "student@example.test",
            password: "😀".repeat(19)
        }
    }, res);

    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /72 bytes/);
});

test("login returns a JWT with user identity and excludes the password hash", async (t) => {
    restoreUserMethods(t);
    const originalSecret = process.env.JWT_SECRET;
    t.after(() => {
        if (originalSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = originalSecret;
    });
    process.env.JWT_SECRET = "test-jwt-secret";

    const id = new mongoose.Types.ObjectId();
    const passwordHash = await bcrypt.hash("correct horse", 10);
    let lookup;
    User.findOne = async (filter) => {
        lookup = filter;
        return {
            _id: id,
            name: "Student",
            email: "student@example.test",
            password_hash: passwordHash,
            role: "STUDENT",
            bio: "Hello",
            branch: "CS",
            year: 2
        };
    };

    const res = createResponse();
    await login({
        body: { email: " STUDENT@EXAMPLE.TEST ", password: "correct horse" }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(lookup, { email: "student@example.test" });
    assert.deepEqual(jwt.verify(res.body.token, process.env.JWT_SECRET), {
        id: id.toString(),
        role: "STUDENT",
        iat: jwt.decode(res.body.token).iat,
        exp: jwt.decode(res.body.token).exp
    });
    assert.equal(res.body.data.id, id.toString());
    assert.equal(Object.hasOwn(res.body.data, "password_hash"), false);
});

test("login rejects an incorrect password", async (t) => {
    restoreUserMethods(t);
    User.findOne = async () => ({
        _id: new mongoose.Types.ObjectId(),
        password_hash: await bcrypt.hash("correct horse", 10)
    });

    const res = createResponse();
    await login({
        body: { email: "student@example.test", password: "wrong password" }
    }, res);

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid email or password");
});

test("login rejects a nonexistent email", async (t) => {
    restoreUserMethods(t);
    const originalCompare = bcrypt.compare;
    let comparedHash;
    t.after(() => {
        bcrypt.compare = originalCompare;
    });
    let lookup;
    User.findOne = async (filter) => {
        lookup = filter;
        return null;
    };
    bcrypt.compare = async (password, hash) => {
        comparedHash = hash;
        return false;
    };

    const res = createResponse();
    await login({
        body: { email: "missing@example.test", password: "correct horse" }
    }, res);

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid email or password");
    assert.deepEqual(lookup, { email: "missing@example.test" });
    assert.equal(typeof comparedHash, "string");
});
