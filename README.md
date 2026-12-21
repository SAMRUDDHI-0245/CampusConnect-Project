# CampusConnect

CampusConnect is a student community platform for discovering peers, building connections, sharing opportunities, and managing applications.

## Technology

- **MongoDB Atlas** with Mongoose
- **Express.js** and **Node.js**
- **React** and **Vite**
- JWT authentication and bcryptjs password hashing

## Architecture

```text
backend/
  config/       MongoDB connection and environment validation
  controller/   Authentication, profile, opportunity, and application logic
  middleware/   JWT authentication, authorization, and request logging
  models/       Mongoose models
  routes/       Express API routes
  test/         Backend unit and live integration tests
frontend/
  src/services/ Frontend API clients
databases/      Historical SQL design artifacts (not used by the backend)
```

The React/Vite frontend calls the Express API at `http://localhost:3000` by default. The API connects to MongoDB before it starts listening.

## Main features

- Student registration and login
- JWT-protected profile retrieval and updates
- Public opportunity listings and owner-controlled opportunity CRUD
- Opportunity applications, student application history, owner-only applicant views, and status updates
- Role-protected admin dashboard
- Student skills, connections, and reports are represented in the data design/models, but there are no corresponding API routes in the current backend

## MongoDB Atlas setup

1. Create an Atlas cluster and database user.
2. Allow the development machine's IP in Atlas Network Access.
3. Copy the cluster connection URI and substitute the database user, password, cluster host, and database name. URL-encode special characters in the password.
4. Do not commit the real URI or credentials.

## Environment configuration

Create `backend/.env` from `backend/.env.example` and set:

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend HTTP port (defaults to `3000`) |
| `MONGODB_URI` | MongoDB connection string; required |
| `JWT_SECRET` | Secret used to sign and verify JWTs; required |
| `CLIENT_URL` | Allowed frontend origin (development default: `http://localhost:5173`) |

The backend exits before listening if `MONGODB_URI` or `JWT_SECRET` is missing. Keep `backend/.env` private and use a strong, unique JWT secret.

## Install and run

Install backend dependencies:

```sh
npm install --prefix backend
```

Configure `backend/.env`, then start the backend:

```sh
npm start --prefix backend
```

In another terminal, install and start the frontend:

```sh
npm install --prefix frontend
npm run dev --prefix frontend
```

The Vite development server normally runs at `http://localhost:5173`.

## API overview

All routes below are served from `http://localhost:3000`. Protected routes require `Authorization: Bearer <JWT>`.

| Method | Path | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET`, `PATCH` | `/api/profile` | Authenticated user |
| `GET` | `/api/opportunities` | Public |
| `POST` | `/api/opportunities` | Authenticated user |
| `PATCH`, `DELETE` | `/api/opportunities/:id` | Opportunity owner |
| `POST` | `/api/applications/:opportunityId` | Authenticated student |
| `GET` | `/api/applications/my` | Authenticated student |
| `GET` | `/api/applications/opportunity/:opportunityId` | Opportunity owner |
| `PATCH` | `/api/applications/:id` | Opportunity owner |
| `GET` | `/api/admin/dashboard` | Admin |
| `GET` | `/api/health`, `/api/db-test` | Health checks |

## Authentication and authorization

Registration stores a bcryptjs password hash and login returns a signed JWT. Password hashes are not included in API responses. The frontend should send the token as a bearer token for protected requests. Opportunity modifications and applicant details are restricted to the opportunity owner; the admin dashboard requires the `ADMIN` role.

## Tests

Run the backend unit tests:

```sh
node --test backend/test/models.test.js backend/test/authController.test.js backend/test/profileController.test.js backend/test/opportunityController.test.js backend/test/applicationController.test.js backend/test/authorize.test.js backend/test/config.test.js
```

The live integration check requires a reachable MongoDB instance, valid backend environment settings, and a running backend:

```sh
node backend/test/live-integration.js
```

Build the frontend:

```sh
npm run build --prefix frontend
```

## GitHub

Repository: [SAMRUDDHI-0245/CampusConnect-Project](https://github.com/SAMRUDDHI-0245/CampusConnect-Project)

## Screenshots

Add current application screenshots here:

- `![CampusConnect home page](docs/screenshots/home.png)` — Home page
- `![CampusConnect opportunities](docs/screenshots/opportunities.png)` — Opportunities
- `![CampusConnect profile](docs/screenshots/profile.png)` — Student profile
