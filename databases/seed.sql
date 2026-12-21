
-- CampusConnect Development Seed Data
-- 1. USERS


INSERT INTO users
    (name, email, password_hash, role, bio, branch, year)
VALUES
    (
        'Rohan',
        'rohan@campusconnect.com',
        'TEMP_HASH',
        'STUDENT',
        'BTech IT student interested in software development.',
        'Information Technology',
        3
    ),
    (
        'Amit',
        'amit@campusconnect.com',
        'TEMP_HASH',
        'STUDENT',
        'Computer Engineering student interested in Java and DBMS.',
        'Computer Engineering',
        3
    );



-- 2. SKILLS


INSERT INTO skills (name)
VALUES
    ('C++'),
    ('Java'),
    ('Python'),
    ('JavaScript'),
    ('SQL'),
    ('DBMS'),
    ('DSA'),
    ('Machine Learning'),
    ('HTML'),
    ('CSS');



-- 3. STUDENT SKILLS


INSERT INTO student_skills
    (student_id, skill_id)
VALUES
    (1, 1), -- Rohan -> C++
    (1, 2), -- Rohan -> Java
    (1, 6), -- Rohan -> DBMS
    (1, 7), -- Rohan -> DSA
    (2, 2), -- Amit -> Java
    (2, 5), -- Amit -> SQL
    (2, 6), -- Amit -> DBMS
    (2, 9); -- Amit -> HTML



-- 4. CONNECTION REQUEST


INSERT INTO connection_requests
    (sender_id, receiver_id, status)
VALUES
    (1, 2, 'PENDING');



-- 5. OPPORTUNITY


INSERT INTO opportunities
    (created_by, title, description, type, deadline)
VALUES
    (
        1,
        'Looking for Java Developer',
        'Need a student with Java and DBMS knowledge for a college project.',
        'PROJECT',
        '2026-09-15 23:59:59'
    );



-- 6. APPLICATION


INSERT INTO applications
    (opportunity_id, applicant_id, status)
VALUES
    (1, 2, 'PENDING');



-- 7. REPORT


INSERT INTO reports
    (reported_by, opportunity_id, reason, status)
VALUES
    (
        2,
        1,
        'This opportunity contains misleading information.',
        'PENDING'
    );