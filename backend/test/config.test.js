const assert = require("node:assert/strict");
const test = require("node:test");
const validateEnvironment = require("../config/validateEnvironment");

test("environment validation requires MongoDB URI and JWT secret", () => {
    assert.throws(
        () => validateEnvironment({}),
        /MONGODB_URI, JWT_SECRET/
    );
    assert.throws(
        () => validateEnvironment({ MONGODB_URI: "mongodb://example.test/db" }),
        /JWT_SECRET/
    );
    assert.throws(
        () => validateEnvironment({ JWT_SECRET: "test-secret" }),
        /MONGODB_URI/
    );
});

test("environment validation accepts required settings", () => {
    assert.doesNotThrow(() => validateEnvironment({
        MONGODB_URI: "mongodb://example.test/db",
        JWT_SECRET: "test-secret"
    }));
});
