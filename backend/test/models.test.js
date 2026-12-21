const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");

const User = require("../models/User");
const Skill = require("../models/Skill");
const ConnectionRequest = require("../models/ConnectionRequest");
const Opportunity = require("../models/Opportunity");
const Application = require("../models/Application");
const Report = require("../models/Report");

const objectId = () => new mongoose.Types.ObjectId();

test("User validates required fields, role, year, and unique email index", async () => {
    const user = new User({
        name: "Student",
        email: "student@example.test",
        password_hash: "hashed-password"
    });

    await user.validate();
    assert.equal(user.role, "STUDENT");
    assert.equal(user.schema.path("created_at").instance, "Date");
    assert.equal(user.schema.path("updated_at").instance, "Date");
    assert.ok(User.schema.path("email").options.unique);

    await assert.rejects(
        new User({
            name: "Student",
            email: "student@example.test",
            password_hash: "hashed-password",
            role: "OWNER"
        }).validate(),
        error => Boolean(error.errors.role)
    );

    for (const year of [undefined, null, 1, 2, 3, 4]) {
        const validUser = new User({
            name: "Student",
            email: "student@example.test",
            password_hash: "hashed-password",
            year
        });
        await validUser.validate();
    }

    for (const year of [0, 5, 2.5, "not-a-number"]) {
        await assert.rejects(
            new User({
                name: "Student",
                email: "student@example.test",
                password_hash: "hashed-password",
                year
            }).validate(),
            error => Boolean(error.errors.year)
        );
    }
});

test("Skill requires a unique name", async () => {
    await assert.rejects(new Skill({}).validate(), error => Boolean(error.errors.name));
    assert.ok(Skill.schema.path("name").options.unique);
});

test("ConnectionRequest references users and rejects self-connections", async () => {
    const id = objectId();
    const request = new ConnectionRequest({ sender_id: id, receiver_id: id });
    await assert.rejects(
        request.validate(),
        error => Boolean(error.errors.receiver_id)
    );
    assert.equal(ConnectionRequest.schema.path("sender_id").options.ref, "User");
    assert.equal(ConnectionRequest.schema.path("status").defaultValue, "PENDING");
});

test("Opportunity requires its owner, title, description, and allowed type", async () => {
    const opportunity = new Opportunity({
        created_by: objectId(),
        title: "Project",
        description: "A project",
        type: "PROJECT"
    });
    await opportunity.validate();
    assert.equal(opportunity.type, "PROJECT");
    assert.equal(Opportunity.schema.path("created_by").options.ref, "User");
    assert.equal(Opportunity.schema.path("created_at").instance, "Date");
    assert.equal(Opportunity.schema.path("updated_at").instance, "Date");

    await assert.rejects(
        new Opportunity({
            created_by: objectId(),
            title: "Project",
            description: "A project",
            type: "INVALID"
        }).validate(),
        error => Boolean(error.errors.type)
    );
});

test("Application references opportunity and user with a compound unique index", async () => {
    const application = new Application({
        opportunity_id: objectId(),
        applicant_id: objectId()
    });
    await application.validate();
    assert.equal(application.status, "PENDING");

    const compoundUniqueIndex = Application.schema.indexes().find(
        ([fields, options]) =>
            fields.opportunity_id === 1 &&
            fields.applicant_id === 1 &&
            options.unique
    );
    assert.ok(compoundUniqueIndex);
    assert.equal(Application.schema.path("opportunity_id").options.ref, "Opportunity");
    assert.equal(Application.schema.path("applicant_id").options.ref, "User");
});

test("Report requires exactly one target and supports both target references", async () => {
    const reportedBy = objectId();
    const reportedUser = objectId();
    const opportunityId = objectId();
    const reportByUser = new Report({
        reported_by: reportedBy,
        reported_user: reportedUser,
        reason: "Inappropriate behavior"
    });
    await reportByUser.validate();
    assert.equal(reportByUser.status, "PENDING");
    assert.equal(reportByUser.schema.path("updated_at"), undefined);

    const reportByOpportunity = new Report({
        reported_by: reportedBy,
        opportunity_id: opportunityId,
        reason: "Misleading listing"
    });
    await reportByOpportunity.validate();

    for (const targets of [{}, { reported_user: reportedUser, opportunity_id: opportunityId }]) {
        await assert.rejects(
            new Report({
                reported_by: reportedBy,
                reason: "Invalid target count",
                ...targets
            }).validate(),
            error => Boolean(error.errors.reported_user)
        );
    }
});
