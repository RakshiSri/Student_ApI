# Student Management System

A full-stack student management application with a REST API and a responsive web frontend. The frontend uses the existing backend API and MongoDB database; it does not create a separate data store.

## Technology

- Backend: Node.js, Express 5, MongoDB, and Mongoose
- Authentication: JWT access/refresh tokens and bcrypt password hashing
- Validation and security: Express Validator, Helmet, rate limiting, MongoDB sanitization, and XSS protection
- Frontend: React, TypeScript, Vite, and React Router

## Requirements

- Node.js and npm
- MongoDB connection string

## Configure the backend

Create a local `.env` file in the project root. Do not commit this file. Set the values for your environment:

```env
PORT=3001
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a strong random secret>
JWT_REFRESH_SECRET=<a different strong random secret>
```

Keep actual credentials and secrets only in your local environment or secret manager.

## Install and run

Install and start the backend from the project root:

```bash
npm install
npm run dev
```

In a second terminal, install and start the frontend:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite. In development, Vite proxies `/api` requests to `http://localhost:3001`. To use another backend address, set `VITE_BACKEND_URL` in `client/.env.local`. For a separately hosted API, set `VITE_API_BASE_URL` to its `/api` URL.

To create a production frontend build:

```bash
cd client
npm run build
```

## Application features

- Public home page, account registration, and login
- JWT-protected student dashboard with add, edit, and delete actions
- Name search, pagination, and marks-descending sort
- Success and error feedback, plus logout

Registration and login use the existing `/api/auth/register` and `/api/auth/login` endpoints. Student routes under `/api/students` require a bearer access token. The frontend uses the existing refresh-token endpoint when needed. Tokens are held in tab-scoped session storage and cleared on logout.

The current student-list API supports `page`, `limit`, name `search`, and `sort=marks` (highest marks first). No other sort fields are currently supported.
