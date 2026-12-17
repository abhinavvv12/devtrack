# DevTrack --- Developer Project & Issue Management Platform

A full-stack MERN application for organizing projects, managing tasks,
collaborating with team members, and tracking bugs in one centralized
workspace.

**Built with React, Node.js, Express, and MongoDB.**

```{=html}
<!-- Add your live demo URL when deployed -->
```

------------------------------------------------------------------------

## Overview

DevTrack helps development teams manage project workflows from a single
application. Users can create projects, add team members, assign tasks,
monitor progress, report software issues, and review project analytics.

## Features

### Authentication & Authorization

-   User registration and login.
-   Password hashing with bcrypt.
-   JWT-based authentication.
-   Protected API endpoints and frontend routes.

### Project Management

-   Create, view, update, and delete projects.
-   Manage project descriptions and statuses.
-   Project ownership and project-specific statistics.

### Team Collaboration

-   Add registered users using their email addresses.
-   View and remove project team members.
-   Restrict team management to project owners.

### Task Management

-   Create, view, update, and delete tasks.
-   Assign tasks to project members.
-   Priorities: Low, Medium, High.
-   Statuses: To Do, In Progress, Done.
-   Due dates.

### Issue & Bug Tracking

-   Report and manage project issues.
-   Assign issues to team members.
-   Severity: Low, Medium, High, Critical.
-   Statuses: Open, In Progress, Resolved, Closed.

### Dashboard & Analytics

-   Project and task statistics.
-   Task completion and status breakdowns.
-   Issue status and severity breakdowns.
-   Recent tasks and reported issues.

------------------------------------------------------------------------

## Tech Stack

  Layer              Technologies
  ------------------ ----------------------------------------
  Frontend           React 19, Vite
  Styling            Tailwind CSS
  Routing            React Router
  HTTP Client        Axios
  Backend            Node.js, Express.js
  Database           MongoDB, Mongoose
  Authentication     JWT, bcryptjs
  Security           Helmet, CORS, Express Rate Limit
  Backend Testing    Jest, Supertest, MongoDB Memory Server
  Frontend Testing   Vitest, React Testing Library
  Version Control    Git, GitHub

------------------------------------------------------------------------

## Project Structure

``` text
Devtrack/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── issues/
│   │   │   ├── projects/
│   │   │   └── tasks/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── test/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
├── .gitignore
└── README.md
```

The backend uses a modular structure: - **Models:** MongoDB schemas and
relationships. - **Controllers:** Application logic and API
operations. - **Routes:** REST API endpoints. - **Middleware:**
Authentication and request processing. - **Config:** Database
configuration.

------------------------------------------------------------------------

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (LTS recommended)
-   npm
-   [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas) or
    a local MongoDB instance
-   Git

### 1. Clone the repository

``` bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Devtrack
```

Replace the placeholder with your actual GitHub repository URL.

### 2. Configure the backend

``` bash
cd server
npm install
```

Create `server/.env`:

``` env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_random_secret
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a strong, private JWT secret.

### 3. Start the backend

``` bash
npm run dev
```

The backend should run at `http://localhost:5000`.

Health check: `http://localhost:5000/api/health`

### 4. Configure the frontend

Open a second terminal from the project root:

``` bash
cd client
npm install
```

Create `client/.env`:

``` env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start the frontend

``` bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

------------------------------------------------------------------------

## API Documentation

All endpoints use the `/api` base path.

### Authentication

  Method   Endpoint               Description
  -------- ---------------------- ----------------------------
  POST     `/api/auth/register`   Register a user
  POST     `/api/auth/login`      Authenticate a user
  GET      `/api/auth/me`         Get the authenticated user

### Projects

  Method   Endpoint                              Description
  -------- ------------------------------------- -------------------------
  POST     `/api/projects`                       Create a project
  GET      `/api/projects`                       Get the user's projects
  GET      `/api/projects/:id`                   Get project details
  PUT      `/api/projects/:id`                   Update a project
  DELETE   `/api/projects/:id`                   Delete a project
  POST     `/api/projects/:id/members`           Add a team member
  DELETE   `/api/projects/:id/members/:userId`   Remove a team member

### Tasks

  Method   Endpoint                                   Description
  -------- ------------------------------------------ -------------------
  POST     `/api/projects/:projectId/tasks`           Create a task
  GET      `/api/projects/:projectId/tasks`           Get project tasks
  PUT      `/api/projects/:projectId/tasks/:taskId`   Update a task
  DELETE   `/api/projects/:projectId/tasks/:taskId`   Delete a task

### Issues

  --------------------------------------------------------------------------------------------
  Method                  Endpoint                                     Description
  ----------------------- -------------------------------------------- -----------------------
  POST                    `/api/projects/:projectId/issues`            Report an issue

  GET                     `/api/projects/:projectId/issues`            Get project issues

  PUT                     `/api/projects/:projectId/issues/:issueId`   Update an issue

  DELETE                  `/api/projects/:projectId/issues/:issueId`   Delete an issue
  --------------------------------------------------------------------------------------------

### Dashboard

  Method   Endpoint                 Description
  -------- ------------------------ -------------------------
  GET      `/api/dashboard/stats`   Get dashboard analytics

Protected endpoints require a JWT access token:

``` http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

------------------------------------------------------------------------

## Testing

### Backend tests

``` bash
cd server
npm test
```

Tools: Jest, Supertest, MongoDB Memory Server.

### Frontend tests

``` bash
cd client
npm run test:run
```

Tools: Vitest, React Testing Library, Jest DOM.

### Production build

``` bash
cd client
npm run build
```

### Latest recorded results

  Test Suite     Passed
  ------------ --------
  Backend            55
  Frontend           23
  **Total**      **78**

All 78 automated tests passed in the latest recorded run. The frontend
production build also completed successfully. These results are
automated test results, not a claim of full end-to-end browser coverage.

------------------------------------------------------------------------

## Security

-   Passwords are hashed using bcryptjs.
-   JWT authentication protects private API routes.
-   Helmet adds HTTP security headers.
-   CORS controls cross-origin access.
-   Express Rate Limit provides request throttling.
-   Environment variables hold sensitive configuration.
-   Project ownership and membership are checked for restricted
    operations.

**Never commit `.env` files, database credentials, or JWT secrets to
GitHub.**

------------------------------------------------------------------------

## Future Improvements

-   Persistent authentication with refresh tokens.
-   Real-time task and issue updates.
-   Email notifications and team invitations.
-   Advanced task filtering and search.
-   File attachments and project documentation.
-   Activity logs and audit history.
-   Expanded end-to-end testing.
-   Production deployment and monitoring.

------------------------------------------------------------------------

## Screenshots

Add screenshots captured from the running application.

Suggested screenshots: 1. Login and registration. 2. Dashboard and
analytics. 3. Project details. 4. Team management. 5. Task management.
6. Issue tracking.

Example image reference:

``` markdown
![DevTrack Dashboard](./screenshots/dashboard.png)
```

------------------------------------------------------------------------

## Deployment

Planned deployment targets: - **Frontend:** Vercel - **Backend:**
Render - **Database:** MongoDB Atlas

Add the live application URL here once deployment is complete.

------------------------------------------------------------------------

## Author

**Abhinav Raparthi**\
Computer Science & Engineering --- Artificial Intelligence & Machine
Learning\
Hyderabad, India

-   GitHub: [Your GitHub Profile](YOUR_GITHUB_PROFILE_URL)
-   LinkedIn: [Your LinkedIn Profile](YOUR_LINKEDIN_PROFILE_URL)

------------------------------------------------------------------------

## License

This project is developed for educational and portfolio purposes. Add an
explicit open-source license if you intend to permit reuse and
redistribution.

------------------------------------------------------------------------

**DevTrack --- Plan Projects. Manage Tasks. Track Issues. Build Better
Software.**
