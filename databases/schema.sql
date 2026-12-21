
-- CampusConnect Database Schema

-- This file contains the structure of the CampusConnect database.
-- Development/test data belongs in seed.sql.

-- 1. USERS

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',

    bio TEXT,

    branch VARCHAR(100),

    year INTEGER,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT users_role_check
        CHECK (role IN ('STUDENT', 'ADMIN')),

    CONSTRAINT users_year_check
        CHECK (year IS NULL OR year BETWEEN 1 AND 4)
);


--skills

CREATE TABLE skills (
    id BIGSERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL UNIQUE
);


-- 3. STUDENT_SKILLS

CREATE TABLE student_skills (
    student_id BIGINT NOT NULL,

    skill_id BIGINT NOT NULL,

    PRIMARY KEY (student_id, skill_id),

    CONSTRAINT fk_student_skills_student
        FOREIGN KEY (student_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_student_skills_skill
        FOREIGN KEY (skill_id)
        REFERENCES skills(id)
        ON DELETE CASCADE
);


-- 4. CONNECTION_REQUESTS

CREATE TABLE connection_requests (
    id BIGSERIAL PRIMARY KEY,

    sender_id BIGINT NOT NULL,

    receiver_id BIGINT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_connection_sender
        FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_connection_receiver
        FOREIGN KEY (receiver_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT connection_status_check
        CHECK (
            status IN (
                'PENDING',
                'ACCEPTED',
                'REJECTED',
                'CANCELLED'
            )
        ),

    CONSTRAINT no_self_connection
        CHECK (sender_id <> receiver_id)
);


-- 5. OPPORTUNITIES

CREATE TABLE opportunities (
    id BIGSERIAL PRIMARY KEY,

    created_by BIGINT NOT NULL,

    title VARCHAR(200) NOT NULL,

    description TEXT NOT NULL,

    type VARCHAR(20) NOT NULL DEFAULT 'OTHER',

    deadline TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_opportunity_creator
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT opportunity_type_check
        CHECK (
            type IN (
                'PROJECT',
                'TEAM',
                'EVENT',
                'OTHER'
            )
        )
);


-- 6. APPLICATIONS

CREATE TABLE applications (
    id BIGSERIAL PRIMARY KEY,

    opportunity_id BIGINT NOT NULL,

    applicant_id BIGINT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_application_opportunity
        FOREIGN KEY (opportunity_id)
        REFERENCES opportunities(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_application_applicant
        FOREIGN KEY (applicant_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT application_status_check
        CHECK (
            status IN (
                'PENDING',
                'ACCEPTED',
                'REJECTED',
                'WITHDRAWN'
            )
        ),

    CONSTRAINT unique_application
        UNIQUE (opportunity_id, applicant_id)
);


-- 7. REPORTS

CREATE TABLE reports (
    id BIGSERIAL PRIMARY KEY,

    reported_by BIGINT NOT NULL,

    reported_user BIGINT,

    opportunity_id BIGINT,

    reason TEXT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_reporter
        FOREIGN KEY (reported_by)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_reported_user
        FOREIGN KEY (reported_user)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_reported_opportunity
        FOREIGN KEY (opportunity_id)
        REFERENCES opportunities(id)
        ON DELETE CASCADE,

    CONSTRAINT report_status_check
        CHECK (
            status IN (
                'PENDING',
                'REVIEWED',
                'RESOLVED',
                'DISMISSED'
            )
        ),

    CONSTRAINT report_exactly_one_target
        CHECK (
            (reported_user IS NOT NULL AND opportunity_id IS NULL)
            OR
            (reported_user IS NULL AND opportunity_id IS NOT NULL)
        )
);