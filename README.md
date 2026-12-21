# CampusConnect

# CampusConnect

CampusConnect is a student community platform for discovering peers, building connections, sharing opportunities, and managing applications.

## Technology Stack

- **MongoDB Atlas** with Mongoose
- **Express.js** and **Node.js**
- **React.js** and **Vite**
- JWT authentication and bcryptjs password hashing

## Architecture

```text
campusconnect/
├── backend/
│   ├── config/       MongoDB connection and environment validation
│   ├── controller/   Authentication, profile, opportunity, and application logic
│   ├── middleware/   JWT authentication and authorization
│   ├── models/       Mongoose models
│   ├── routes/       Express API routes
│   └── test/         Backend unit and integration tests
├── frontend/
│   └── src/
│       └── services/ Frontend API clients
└── databases/        Historical SQL design artifacts
```

The React/Vite frontend communicates with the Express API at `http://localhost:3000` by default. The API connects to MongoDB before starting the server.

## Main Features

- Student registration and login
- JWT-protected profile retrieval and updates
- Public opportunity listings
- Opportunity creation, updating, and deletion by owners
- Opportunity applications and application history
- Owner-only applicant views and application status updates
- Role-protected admin dashboard

Student skills, connections, and reports are represented in the data models, but corresponding API routes are not currently implemented.

## MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Allow your development machine's IP address through Atlas Network Access.
4. Copy your MongoDB connection URI.
5. Configure the URI in your backend environment file.
6. Never commit database credentials.

## Environment Configuration

Create `backend/.env` using `backend/.env.example`.

| Variable | Purpose |
|---|---|
| `PORT` | Backend HTTP port (default: 3000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `CLIENT_URL` | Allowed frontend origin |

Keep `backend/.env` private and use a strong, unique JWT secret.

## Installation and Running

### 1. Clone the repository

```bash
git clone https://github.com/SAMRUDDHI-0245/CampusConnect-Project.git
cd CampusConnect-Project
```

### 2. Install backend dependencies

```bash
npm install --prefix backend
```

### 3. Configure environment variables

Create `backend/.env` and configure your MongoDB URI and JWT secret.

### 4. Start the backend

```bash
npm start --prefix backend
```

Backend runs at:

`http://localhost:3000`

### 5. Install frontend dependencies

Open another terminal:

```bash
npm install --prefix frontend
```

### 6. Start the frontend

```bash
npm run dev --prefix frontend
```

Frontend normally runs at:

`http://localhost:5173`

## API Overview

All routes are served from `http://localhost:3000`.

Protected routes require:

```text
Authorization: Bearer <JWT>
```

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET, PATCH | `/api/profile` | Authenticated user |
| GET | `/api/opportunities` | Public |
| POST | `/api/opportunities` | Authenticated user |
| PATCH, DELETE | `/api/opportunities/:id` | Opportunity owner |
| POST | `/api/applications/:opportunityId` | Authenticated student |
| GET | `/api/applications/my` | Authenticated student |
| GET | `/api/applications/opportunity/:opportunityId` | Opportunity owner |
| PATCH | `/api/applications/:id` | Opportunity owner |
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/health`, `/api/db-test` | Health checks |

## Authentication and Authorization

- Passwords are hashed using bcryptjs.
- JWT tokens are issued after successful login.
- Password hashes are never returned in API responses.
- Protected endpoints require a valid bearer token.
- Opportunity modifications and applicant details are restricted to the opportunity owner.
- The admin dashboard requires the ADMIN role.

## Testing

Run backend unit tests:

```bash
node --test backend/test/*.test.js
```

For live integration testing, configure `backend/.env`, ensure MongoDB Atlas is reachable, and run:

```bash
node backend/test/live-integration.js
```

The live integration test verifies authentication, profiles, opportunities, applications, authorization, database persistence, and temporary test-data cleanup.

## Screenshots

Add screenshots of the following application pages:

- Landing page
- Student registration and login
- Student dashboard
- Opportunity listing
- Opportunity creation
- Student profile
- Application management
- Admin dashboard

## Contributors

- **Samruddhi Lande** – [SAMRUDDHI-0245](https://github.com/SAMRUDDHI-0245)
- **Rohan Dhikale** – [rohan-112005](https://github.com/rohan-112005)

## Repository

[CampusConnect – GitHub Repository](https://github.com/SAMRUDDHI-0245/CampusConnect-Project)
