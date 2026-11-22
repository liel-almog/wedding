# Wedding Clerk authentication demo

Use the existing Clerk application's **development instance**. In the Clerk Dashboard, copy its publishable key and secret key from **API keys**, and copy the two admins' `user_…` IDs from **Users** in that same instance. The admins need accounts that can sign in with one of the instance's enabled methods. The examples contain placeholders.

## Backend

From the repository root, in one terminal:

```bash
cd backend
cp -n .env.example .env
```

Fill in `CLERK_SECRET_KEY` and `CLERK_ADMIN_USER_IDS` in `backend/.env`. Then run the following from `backend/`:

```bash
set -a
source .env
set +a
go run ./cmd/api
```

The API listens at `http://127.0.0.1:8080`. `FRONTEND_ORIGIN` controls CORS and the allowed Clerk token origin. If you change the frontend URL, update it to match the exact browser origin. Keep the secret key in the backend environment.

## Frontend

From the repository root, in another terminal:

```bash
cd frontend
npm ci
cp -n .env.example .env.local
```

Fill in `VITE_CLERK_PUBLISHABLE_KEY` in `frontend/.env.local`, run `npm run dev -- --strictPort` from `frontend/`, and open `http://localhost:3000`. Sign in, open **Open admin page**, and click **Call admin API**.

`GET /api/admin` returns `200` and `{"user_id":"user_…"}` for either configured admin, `403` for other signed-in users, and `401` for missing or invalid session tokens. Sign out from the home page.

Run `npm run build` in `frontend/` and `go test ./...` in `backend/` to verify the projects locally.
