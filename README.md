# Student Management System

A full-stack application for managing student records. The React frontend uses the existing Express API and MongoDB database; it does not create a separate data store.

## Features

- Home, account registration, and login pages
- JWT-protected student dashboard
- Student listing, add, edit, and delete
- Name search, pagination, and marks sorting (highest first)
- Success and error feedback, plus logout

## Technologies

- **Frontend:** React, TypeScript, Vite, React Router
- **Backend:** Node.js, Express, Mongoose, MongoDB
- **Authentication:** JWT access/refresh tokens and bcrypt password hashing
- **Validation/security:** Express Validator, Helmet, rate limiting, MongoDB sanitization, and XSS protection

## Project layout

```text
Student_API/
├── client/                 # React + TypeScript frontend
│   └── src/
│       ├── api/            # Calls to the existing backend API
│       ├── auth/           # Login state and token handling
│       ├── components/     # Shared UI and student form
│       └── pages/          # Home, registration, login, and dashboard
├── controllers/            # Backend request handlers
├── middleware/             # JWT authentication and security middleware
├── models/                  # Mongoose User and Student schemas
├── routes/                  # Authentication and student API routes
├── api/                     # Vercel Function entry points
├── server.js                # Express setup and MongoDB connection
├── package.json             # Backend and combined development scripts
├── vercel.json              # Vercel build, API, and SPA routing configuration
└── DEMO_GUIDE.md            # Demonstration walkthrough and viva questions
```

## Requirements

- Node.js and npm
- MongoDB Community installed and running locally

## Local setup

### 1. Configure the backend environment

Create a `.env` file in the project root and set these values for your local setup. Keep the existing MongoDB URI if it points to the database containing your project records.

```env
PORT=3001
MONGO_URI=<your existing local MongoDB connection string>
JWT_SECRET=<a strong random secret>
JWT_REFRESH_SECRET=<a different strong random secret>
```

Do not commit `.env` or paste secrets into frontend environment files. The root `.gitignore` excludes `.env` files.

### 2. Start MongoDB

If MongoDB Community is installed through Homebrew:

```bash
brew services start mongodb-community
brew services list | grep mongodb-community
```

The backend connects to the database named in `MONGO_URI`. It does not seed, clear, or replace student records.

### 3. Install dependencies

Run these commands from the project root:

```bash
npm install
npm --prefix client install
```

### 4. Start the frontend and backend

From the project root:

```bash
npm run dev:all
```

Open [http://localhost:5173](http://localhost:5173). The backend listens on port `3001`; Vite serves the frontend on port `5173` and proxies `/api` requests to `http://localhost:3001`.

Stop both development processes with **Ctrl+C** in the terminal running `dev:all`. If the backend is already running separately, stop it in its own terminal before starting `dev:all`; otherwise port `3001` may already be occupied.

To run the applications in separate terminals instead:

```bash
# Terminal 1, project root
npm run dev

# Terminal 2, project root
npm --prefix client run dev
```

For a production frontend build:

```bash
npm run build
```

## Deploy frontend and backend together on Vercel

The repository is configured for one Vercel project rooted at the repository root. Vercel builds the React app from `client/` into `client/dist`, serves it as the frontend, and runs the existing Express app as a serverless function for `/api` requests. Client-side routes fall back to the SPA entry point. `/api/health` checks that the function is responding and does not require MongoDB; registration, login, and student API requests connect to MongoDB.

1. Import this repository into Vercel and keep the project root set to the repository root (not `client/`).
2. In the Vercel project settings, add `MONGO_URI`, `JWT_SECRET`, and `JWT_REFRESH_SECRET` for each environment you will use. Use the existing database URI and secret values; never add them to source code or `VITE_*` variables.
3. Deploy through Vercel when you are ready. The frontend calls the same deployment origin at `/api`; no separate frontend or backend URL is required.

Vercel Functions require a reachable MongoDB service. The Vercel Hobby plan may cover hosting within its current usage limits, but usage beyond those limits and MongoDB hosting may incur charges; confirm provider pricing for your accounts.

## API overview

- `POST /api/auth/register` — create an account
- `POST /api/auth/login` — sign in and receive JWT tokens
- `POST /api/auth/refresh` — request a new access token
- `/api/students` — protected student list and create endpoints
- `/api/students/:id` — protected read, update, and delete endpoints

Student listing accepts `page`, `limit`, `search`, and `sort=marks`. The current backend supports name search and marks-descending sorting; it does not currently offer other sort fields.

## Authentication notes

Student API requests use a bearer access token. The frontend stores access and refresh tokens in tab-scoped `sessionStorage`, refreshes the access token when needed, and clears stored tokens on logout. The backend currently issues access tokens for 7 days and refresh tokens for 30 days. Logout clears this browser tab's tokens; it does not revoke a JWT already issued by the backend.

For a guided walkthrough, database/API explanations, troubleshooting tips, and viva questions, see [DEMO_GUIDE.md](./DEMO_GUIDE.md).
