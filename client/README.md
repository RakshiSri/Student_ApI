# Campus Desk

The React/Vite frontend is isolated in `client/` and uses the existing Express API and MongoDB-backed data. It does not create another database or replace backend functionality.

## Run the application

1. Configure the existing backend environment (MongoDB URI and JWT secrets) in the project root `.env` file.
2. From the project root, install backend dependencies if needed with `npm install`, then start the API with `npm run dev` (port 3001 by default).
3. In a separate terminal, enter `client/`; install frontend dependencies with `npm install` if needed, then start Vite with `npm run dev`.
4. Open the local URL printed by Vite.

The public home page, registration, and login are at `/`, `/register`, and `/login`; the authenticated directory is at `/students`. Registration uses the existing `/api/auth/register` route, and a newly registered user then signs in through `/api/auth/login`.

When running locally without an override, Vite proxies `/api` requests to `http://localhost:3001`. Set `VITE_BACKEND_URL` to the backend origin (scheme and host, without `/api`) when using a different backend; the frontend sends API requests to its `/api` path. For Vercel, set `VITE_BACKEND_URL` to the deployed backend origin. `VITE_API_BASE_URL` remains available as an override when the full API prefix is needed (for example, `https://api.example.com/api`). Do not use a localhost URL for a production deployment.

Student routes use the existing bearer-token authentication and refresh endpoints. Tokens are held in tab-scoped `sessionStorage` and cleared on logout. The directory uses the existing server-side page, limit, name-search, and marks-descending sort parameters. No extra sort fields are sent because the backend does not currently support them.
