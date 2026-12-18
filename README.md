# DevTrack: Developer Project & Issue Management Platform

A full-stack MERN application for organizing projects, managing tasks, collaborating with team members, and tracking bugs in one centralized workspace.

**Live demo:** https://devtrack-phi-steel.vercel.app
**Repository:** https://github.com/abhinavvv12/devtrack

---

## 1. Problem Statement

Small development teams often track work across scattered tools: task lists in one place, bug reports in another, and no shared view of progress. DevTrack provides a single workspace where a team can create a project, add members, assign tasks, report issues, and monitor progress from a dashboard.

## 2. Features

**Authentication & Security**
- User registration and login with JWT-based authentication
- Password hashing with bcrypt
- Protected frontend routes and protected API endpoints

**Project Management**
- Create, edit, and delete projects
- Project ownership and membership model
- Add team members by registered email address
- Deleting a project removes its related tasks and issues

**Task Management**
- Create, update, and delete tasks within a project
- Priority (Low / Medium / High), status (To Do / In Progress / Completed), and due date
- Assign tasks to project members

**Issue Tracking**
- Report issues with severity (Low / Medium / High / Critical)
- Track status (Open / In Progress / Resolved / Closed)
- Assign issues to project members

**Dashboard**
- Aggregate view of total projects, tasks, and open issues
- Task progress and issue overview breakdowns, issue severity summary, recent tasks

**Validation & Error Handling**
- Server-side input validation and duplicate-key handling
- Consistent try/catch handling in controllers and a global error handler
- Authorization checks so only project members can access project resources

## 3. Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), React Router, Context API, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Testing | Jest, Supertest, MongoDB Memory Server (backend); Vitest, React Testing Library (frontend) |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas |
| AI tooling | Code0 VS Code extension |

## 4. Architecture

```
devtrack/
├── client/                 # React frontend
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── context/        # Auth state (Context API)
│       ├── hooks/          # Custom hooks
│       ├── pages/          # Route-level pages
│       ├── services/       # API client layer
│       └── test/           # Vitest + RTL tests
└── server/                 # Express backend
    ├── src/
    │   ├── config/         # DB and environment configuration
    │   ├── controllers/    # Request handling and business logic
    │   ├── middleware/     # Auth middleware, error handling
    │   ├── models/         # Mongoose schemas (User, Project, Task, Issue)
    │   └── routes/         # REST route definitions
    └── tests/              # Jest + Supertest integration tests
```

**Request flow:** React page → service layer (API client) → Express route → auth middleware → controller → Mongoose model → MongoDB. Responses return as JSON and update React state through the auth/context layer.

**Main API groups** (all except auth require a valid JWT):
- `/api/auth`: register, login
- `/api/projects`: project CRUD and member management
- `/api/projects/:projectId/tasks`: task CRUD
- `/api/projects/:projectId/issues`: issue CRUD
- `/api/dashboard`: aggregated statistics

*(Verify these route paths against `server/src/routes` before submitting and adjust if they differ.)*

## 5. Setup and Installation

**Prerequisites:** Node.js 18+, npm, and a MongoDB instance (local or Atlas).

```bash
git clone https://github.com/abhinavvv12/devtrack.git
cd devtrack
```

**Backend**
```bash
cd server
npm install
cp .env.example .env
```
Edit `.env`:
```
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a long, random secret>
CLIENT_URL=http://localhost:5173
```

**Frontend**
```bash
cd client
npm install
```
Create `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

## 6. Running the Application

```bash
# Terminal 1: backend
cd server
npm run dev

# Terminal 2: frontend
cd client
npm run dev
```
Open http://localhost:5173, register an account, and create your first project.

**Run tests**
```bash
cd server && npm test      # backend
cd client && npm test      # frontend
```

## 7. Screenshots

| Login | Register |
|---|---|
| ![Login](screenshots/Login.jpeg) | ![Register](screenshots/Register.jpeg) |

| Dashboard | Project details |
|---|---|
| ![Dashboard](screenshots/dashboard.jpeg) | ![Project](screenshots/project.jpeg) |

| Tasks & issues |
|---|
| ![Tasks and issues](screenshots/tasks and Issues.jpeg) |

## 8. Testing & Debugging

- **Backend:** Jest and Supertest integration tests run against an in-memory MongoDB (MongoDB Memory Server), covering auth, project, task, and issue endpoints, including validation and authorization edge cases.
- **Frontend:** Vitest and React Testing Library tests cover component rendering, state handling, and API error handling.
- **Manual testing:** Registration, login, project creation, member invitation, task assignment, issue reporting, and dashboard statistics were exercised against the deployed application.

## 9. Known Limitations

- No dedicated rate limiting on authentication endpoints.
- No end-to-end (browser-level) tests; coverage is unit and integration only.
- The access token is held in memory, so a page refresh requires logging in again.
- Authorization and validation logic is repeated across controllers and could be extracted into shared middleware.
- API success-response shapes are not fully uniform across all endpoints.
- Password policy enforces a minimum length only.

## 10. AI Development Experience: Code0

I used the **Code0 VS Code extension** (Code-Zero agent) as a review and analysis assistant throughout development. For each activity below, Code0 produced a structured report, and I treated its output as a list of hypotheses to check against the code myself.

### Activity 1: Architecture analysis
- **Prompt:** Analyze the full codebase, explain how React communicates with the Express API, the responsibilities of models, controllers, routes, middleware and context providers, and the auth flow from login to protected requests.
- **How it helped:** Produced a map of the frontend/backend layers and the auth flow, and flagged duplicated authorization logic across controllers.
- **What I verified:** Traced the login → token → protected request path myself in `AuthContext`, the API service, and the auth middleware, and confirmed which controllers repeat the ownership/membership checks.
- **Outcome:** Confirmed the MVC separation; recorded the duplicated authorization checks as a known limitation and a refactor target.

### Activity 2: REST API and error-handling review
- **Prompt:** Review all routes, controllers, middleware and models for naming, status codes, validation, ObjectId handling, authorization responses, and response consistency.
- **How it helped:** Highlighted inconsistent 403 vs 404 responses on authorization failures, uneven validation, and inconsistent response formats.
- **What I verified:** Read each flagged controller function and reproduced the behavior with requests; dismissed findings that did not hold up on inspection.
- **Outcome:** Documented the confirmed inconsistencies and prioritized fixes.

### Activity 3: Security audit of authentication and authorization
- **Prompt:** Audit the user model, password hashing, registration/login, JWT generation and verification, protected routes, project/task/issue authorization, CORS and rate limiting; report risk, file, severity and fix for each finding.
- **How it helped:** Surfaced the missing auth-specific rate limiting, weak password policy, no account lockout, in-memory token trade-offs, and CORS configuration risks.
- **What I verified:** Checked the bcrypt usage and JWT verification in the source, and confirmed the rate-limit and password-policy gaps directly in the code.
- **Outcome:** Confirmed password hashing and project-scoped routes are sound; listed the remaining gaps under Known Limitations.

### Activity 4: Test coverage assessment
- **Prompt:** Analyze the Jest/Supertest and Vitest setups and all test files; assess endpoint coverage, auth/validation edge cases, workflow gaps and test isolation, without inventing coverage percentages.
- **How it helped:** Identified strong backend integration coverage and the absence of end-to-end user-journey tests and multi-user dashboard scenarios.
- **What I verified:** Ran both test suites locally and checked the test files against the endpoints Code0 listed as covered.
- **Outcome:** Documented the end-to-end testing gap as a known limitation.

### Activity 5: Deployment configuration review
- **Prompt:** Inspect Vercel config, Render start settings, API base URL and env handling, CORS, MongoDB connection, health check, and SPA routing, without exposing secret values.
- **How it helped:** Flagged hardcoded localhost values in the example environment file and CORS settings, and a placeholder JWT secret, as production blockers.
- **What I verified:** Checked the actual environment configuration on the hosting dashboards and confirmed the deployed app uses a real secret and correct API/CORS origins.
- **Outcome:** Deployed frontend on Vercel and backend on Render with direct-URL refresh handled for SPA routes.

## 11. Author

**Raparthi Abhinav**
B.Tech, Computer Science and Engineering (AI & ML), Gurunanak Institute of Technology
GitHub: https://github.com/abhinavvv12
