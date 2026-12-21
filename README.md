# CampusConnect
### A Student Community & Collaboration Platform

CampusConnect is a full-stack MERN application developed by Samruddhi Lande to help students discover opportunities, connect with peers, showcase their skills and collaborate on projects.

## 1. Project Overview

CampusConnect provides a centralized platform where students can create profiles, explore project opportunities, apply for collaborations and manage their applications.

The goal is to simplify student networking and make collaboration opportunities more accessible.

## 2. Features

- **Authentication:** Student registration, login and JWT-based authentication.
- **Profile Management:** View and update student profiles.
- **Opportunity Management:** Create, browse, edit and delete opportunities.
- **Applications:** Apply for opportunities and manage application status.
- **Authorization:** Protected routes and role-based access control.
- **Admin:** Protected admin dashboard endpoint.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Node.js | Backend runtime |
| Express.js | REST APIs |
| MongoDB Atlas | Database |
| Mongoose | Database modelling |
| JWT & bcrypt | Authentication and password security |
| Vite | Frontend development |
| Git & GitHub | Version control |

## 4. Application Architecture

CampusConnect follows a client-server architecture. The React frontend communicates with the Express backend through REST APIs, while Mongoose handles database operations.

```text
       React Frontend
              |
           REST APIs
              |
      Node.js + Express
              |
     Routes & Controllers
              |
           Mongoose
              |
        MongoDB Atlas
```

## 5. Project Structure

```text
CampusConnect/
├── backend/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── test/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
│
├── .gitignore
└── README.md
```

## 6. Installation and Setup

**Prerequisites:** Node.js, npm, Git and a MongoDB Atlas account.

### Clone the repository

```bash
git clone https://github.com/SAMRUDDHI-0245/CampusConnect-Project.git
cd CampusConnect-Project
```

### Install dependencies

```bash
npm install --prefix backend
npm install --prefix frontend
```

### Configure environment variables

Create `backend/.env` using `backend/.env.example` and configure the required MongoDB connection string and other environment variables.

### Run the backend

```bash
npm start --prefix backend
```

### Run the frontend

Open another terminal:

```bash
npm run dev --prefix frontend
```

**Application URLs:**
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## 7. API Functionality

| Module | Operations |
|---|---|
| Authentication | Registration and login |
| Profile | Retrieve and update profiles |
| Opportunities | Create, read, update and delete |
| Applications | Apply, view applicants and update status |
| Admin | Protected dashboard endpoint |

**Database Health Check:** `GET /api/db-test`

## 8. Application Screenshots

Screenshots of the main application workflows:

- Landing Page
- Registration and Login
- Student Dashboard
- Opportunities
- Create Opportunity
- Applications

*Add actual application screenshots here.*

## 9. Testing and Validation

The application was tested for:

- User registration and login.
- Duplicate registration and invalid credentials.
- Password hashing and authentication.
- Profile and opportunity operations.
- Application submission and duplicate prevention.
- Authorization and access control.
- MongoDB connectivity and data persistence.

Run backend tests:

```bash
npm test --prefix backend
```

**Result:** 39 backend tests passed during development. Live integration testing with MongoDB Atlas was also completed.

## 10. AI Development Experience – Code0

The Code0 VS Code Extension was used as an AI-assisted development tool during implementation, debugging and testing.

### Development Activities

1. **MongoDB Integration:** Assisted with Mongoose configuration and database connectivity.
2. **Database Models:** Assisted with schema creation and validation.
3. **Authentication:** Assisted with JWT authentication, password hashing and validation.
4. **Backend APIs:** Assisted with profile, opportunity and application API migration.
5. **Testing & Debugging:** Assisted with resolving integration issues and improving tests.

**Independent Verification:** Database connectivity, API responses, authentication workflows and database operations were independently tested. The backend test suite passed 39 tests, and live integration testing was completed.

## 11. Known Limitations

- Skills and connection models exist, but their complete API workflows are not implemented.
- Reporting model exists, but reporting APIs are not implemented.
- Admin dashboard functionality is currently limited.

## 12. Future Enhancements

- Complete student networking functionality.
- Skill management and matching.
- Reporting and moderation system.
- Expanded admin dashboard.
- Notifications and real-time communication.

## 13. Project Maintainer

**Samruddhi Lande**

[GitHub Profile](https://github.com/SAMRUDDHI-0245)

---

*CampusConnect – Connecting Students, Creating Opportunities.*
