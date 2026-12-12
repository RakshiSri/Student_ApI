# Student Management System — Demonstration Guide

This guide is for running and presenting the project locally on a Mac. The application uses the existing backend and MongoDB database; it does not require cloud hosting.

## 1. Project introduction

The Student Management System is a web application for maintaining student records. An administrator can sign in, view the student directory, search and sort records, and add, edit, or remove student information.

### Problem statement

Managing student details manually can make it difficult to find records, keep information current, and prevent unauthorized access. This project provides a browser-based interface backed by a REST API and a MongoDB database.

### Objectives

- Provide a responsive frontend for student administration.
- Keep student information in the existing MongoDB database.
- Connect the frontend to the existing Express API rather than duplicate backend logic.
- Require JWT authentication for student-management endpoints.
- Validate inputs and apply the backend's existing security middleware.

## 2. Technologies used

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Authentication | JWT access/refresh tokens, bcrypt password hashing |
| Validation and security | Express Validator, Helmet, rate limiting, MongoDB sanitization, XSS protection |

## 3. Application architecture

### Frontend

The frontend is in `client/`:

- `src/pages/` contains the home, registration, login, and student dashboard pages.
- `src/components/` contains reusable interface elements and the student form.
- `src/api/` sends HTTP requests to the backend and handles authentication tokens.
- `src/auth/` maintains the signed-in state and logout behavior.
- `vite.config.ts` proxies requests beginning with `/api` to the backend during local development.

The browser uses `http://localhost:5173`. Vite forwards API calls to the backend at `http://localhost:3001`, so the frontend does not connect directly to MongoDB.

### Backend

The backend is organized around:

- `server.js` — configures Express, security middleware, routes, and the MongoDB connection.
- `api/` — exposes the existing Express app as a Vercel Function for `/api` requests.
- `vercel.json` — builds the Vite frontend and serves client-side routes through its SPA entry point.
- `routes/` — maps HTTP methods and paths to handlers, and applies authentication to student routes.
- `controllers/` — implements registration, login, token refresh, and student operations.
- `middleware/` — verifies JWT bearer tokens before protected requests.
- `models/` — defines the Mongoose user and student schemas.

### MongoDB connection

The backend reads `MONGO_URI` from the root `.env` file locally, and connects with Mongoose before it begins listening for requests. On Vercel, it reads the same variable from project environment settings and connects when handling registration, login, and student API requests. `/api/health` checks that the function is responding without requiring MongoDB. MongoDB must be reachable in the chosen environment, and the URI must point to the existing database you intend to use. The application does not create a replacement database, reset records, or seed sample students automatically.

## 4. REST API and authentication

The frontend sends HTTP requests to the existing API. `/health` remains available for local checks and is mapped to `/api/health` on Vercel:

| Method and path | Purpose | Authentication |
| --- | --- | --- |
| `POST /api/auth/register` | Register a user with name, email, and password | No |
| `POST /api/auth/login` | Verify credentials and return access/refresh tokens | No |
| `POST /api/auth/refresh` | Exchange a valid refresh token for a new access token | Refresh token in request body |
| `GET /api/students?page=1&limit=10` | List students | Bearer access token |
| `GET /api/students/:id` | Read one student | Bearer access token |
| `POST /api/students` | Add a student | Bearer access token |
| `PUT /api/students/:id` | Replace a student's details | Bearer access token |
| `PATCH /api/students/:id` | Update selected student fields | Bearer access token |
| `DELETE /api/students/:id` | Delete a student | Bearer access token |
| `GET /api/health` | Check API availability (also available as `/health`) | No |

The student-list endpoint supports:

- `page` and `limit` for pagination.
- `search` for a case-insensitive name search.
- `sort=marks` to order students by highest mark first.

The current backend does not implement other sort fields. Student records include a name, unique roll number, unique email, marks, enrollment date, and active status.

### Authentication and security

1. Registration stores a bcrypt hash of the password; the plain password is not stored by the backend.
2. Login verifies the supplied password against the stored hash.
3. On success, the backend issues a signed access token and refresh token.
4. The frontend stores tokens in tab-scoped `sessionStorage` and sends the access token as `Authorization: Bearer <token>` for student requests.
5. If an access token expires, the frontend attempts to refresh it. If refresh fails, it clears the tokens and returns the user to the signed-out state.
6. Logout clears the tokens from the current browser tab. It does not revoke tokens server-side; an already issued JWT remains valid until it expires if it is otherwise obtained.

The backend also applies input validation, HTTP security headers, request rate limiting, MongoDB sanitization, and XSS protection. Keep `.env` local and never put backend secrets in frontend environment variables or source control.

## 5. Local startup

### One-time preparation

1. Confirm Node.js and npm are installed.
2. Create and configure the root `.env` file with `PORT`, `MONGO_URI`, `JWT_SECRET`, and `JWT_REFRESH_SECRET`. Use the correct existing local MongoDB URI and keep secret values private.
3. Start MongoDB Community if it is installed through Homebrew:

   ```bash
   brew services start mongodb-community
   brew services list | grep mongodb-community
   ```

4. From the project root, install both sets of dependencies:

   ```bash
   npm install
   npm --prefix client install
   ```

### Start both applications

From the project root:

```bash
npm run dev:all
```

Open [http://localhost:5173](http://localhost:5173). Leave the terminal running while you demonstrate. Press **Ctrl+C** in that terminal to stop both development processes.

If port `3001` is already in use, stop the other backend process in the terminal where it was started before running `dev:all`. Do not terminate an unknown process.

To run the applications separately, use two terminals from the project root:

```bash
# Terminal 1
npm run dev
```

```bash
# Terminal 2
npm --prefix client run dev
```

## 6. Deploying both apps on Vercel

The Vercel project should use the repository root as its project root. Its configuration builds `client/` and deploys the existing Express API through the `api/` function entry point. Set `MONGO_URI`, `JWT_SECRET`, and `JWT_REFRESH_SECRET` in Vercel's project environment-variable settings; never put these values in frontend variables or source files. The deployed frontend calls `/api` on the same Vercel domain. Do not deploy until the intended MongoDB service is reachable from Vercel.

## 7. Suggested demonstration sequence

1. **Introduce the project.** Explain that the React frontend connects to the existing Express REST API and local MongoDB.
2. **Show the home page.** Point out the available registration and login navigation.
3. **Register or sign in.** Use a demo account you control. Do not display or read passwords, JWTs, or secret environment values during the presentation.
4. **Show the dashboard.** Point out the student table, total count, enrollment date, best mark, and status.
5. **Search.** Search for a name already present in the database, then clear the search.
6. **Sort.** Choose **Marks: highest first** and explain that this is the sort option currently supported by the backend.
7. **Add a demo student.** Use clearly identifiable demo details and a unique roll number and email. Confirm the success message and the new table row.
8. **Edit that demo student.** Change a detail, save, and show that the row updates.
9. **Show pagination if the dataset has more than 10 students.** The dashboard page size is 10, so the next-page control is disabled for smaller result sets. Do not add or remove existing records just to force this step.
10. **Delete only the demo student you just created, if you want to demonstrate deletion.** Review the confirmation dialog first. Deletion is permanent; never choose an existing student record for this step.
11. **Sign out.** Explain that logout clears the current tab's stored tokens.
12. **Show protection.** If useful, explain that the backend returns `401 Unauthorized` for student API requests without a valid bearer token.

The database may already contain real project records. For the safest demonstration, use only a dedicated test account and a clearly marked student record that you created for the presentation.

## 8. Common problems and solutions

| Symptom | Checks and solution |
| --- | --- |
| Backend reports MongoDB connection failure | Confirm the MongoDB service is running and `MONGO_URI` points to the intended local database. Restart the backend after changing `.env`. |
| `EADDRINUSE` or port 3001 is already occupied | Stop the backend already running in its own terminal, then start `npm run dev:all`. Avoid killing a process you cannot identify. |
| Frontend does not open on port 5173 | Check the Vite terminal for startup errors and make sure no other process is using port 5173. |
| Frontend cannot reach the API locally | Confirm the backend is listening on port 3001. The Vite proxy forwards `/api` to `http://localhost:3001`. |
| Frontend cannot reach the API on Vercel | Confirm the request uses `/api`, the Vercel API function is deployed, and the three backend environment variables are set in Vercel. Review function logs for MongoDB connectivity errors. |
| Student page redirects to login or shows an authentication error | Sign in again. An expired or invalid access and refresh token requires a fresh login. |
| Registration says the email is already registered | Choose an email not already used by an account. |
| Adding a student fails with a duplicate message | Roll number and email must each be unique in the existing database. Use new demo values. |
| Form reports missing or invalid fields | Check required name, roll number, and valid email fields. Follow any validation message shown by the application. |
| Changes do not appear in the browser | Confirm the API request succeeded, wait for the table to reload, and check the backend and Vite terminals for errors. |
| Too many requests response | The backend rate-limits requests. Pause briefly before retrying. |

## 9. Example viva questions and answers

**1. What problem does the project solve?**

It provides a single web interface to view and manage student records, backed by an API and database instead of manual record handling.

**2. What is the role of React in this project?**

React renders the pages and interactive components. It calls the backend API for data and does not connect directly to MongoDB.

**3. What is a REST API?**

A REST API exposes resources through HTTP paths and methods. For example, `GET /api/students` reads a student list and `POST /api/students` creates a record.

**4. What does Express do?**

Express receives HTTP requests, applies middleware, routes them to controller functions, and sends responses to the frontend.

**5. What does Mongoose do?**

Mongoose maps application data to MongoDB documents and provides schemas, model operations, and validation.

**6. How is a user's password protected?**

The backend hashes it with bcrypt when registering and compares the submitted password with the stored hash during login.

**7. How do protected student routes work?**

The frontend attaches a signed JWT in the `Authorization` bearer header. Backend authentication middleware verifies it before the student route handler runs.

**8. What is the purpose of the refresh token?**

It allows the frontend to request a new access token when the current access token is no longer accepted, without immediately asking the user to sign in again.

**9. How does search and pagination work?**

The frontend sends the search text, page number, and page size as query parameters. The backend filters and paginates the MongoDB query and returns the records and page totals.

**10. How is sorting implemented?**

The UI sends `sort=marks`; the backend sorts using the marks score in descending order. Other sort fields are not currently implemented.

**11. What is the Vite proxy used for?**

During development, it forwards frontend `/api` requests to the backend. This lets the frontend use the same relative API paths without connecting to MongoDB or duplicating the backend.

**12. What security measures are used?**

The project uses bcrypt, JWT authentication, Express Validator, Helmet, rate limiting, MongoDB sanitization, and XSS protection. Secrets are kept in the local `.env`, which is ignored by Git.

**13. Does logout revoke the JWT on the server?**

No. Current logout clears the tokens from the browser tab. The backend does not maintain a token revocation list, so an already issued token remains valid until expiry if exposed.

**14. How can you avoid deleting real student data during a demo?**

Create a clearly identifiable demo record, use it for the edit/delete demonstration, and never select a pre-existing student.
