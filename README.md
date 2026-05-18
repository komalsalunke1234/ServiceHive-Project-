# Smart Leads Dashboard

Smart Leads Dashboard is a full-stack MERN CRM built with TypeScript, Express, MongoDB, React, Tailwind, React Hook Form, Zod, Recharts, and React Hot Toast.

## What it includes

- JWT authentication with role-based access control
- Lead management with search, filters, pagination, assignment, notes, and follow-ups
- Admin employee management
- Dashboard analytics with charts and KPI cards
- Swagger API docs on the backend
- Responsive SaaS-style UI with a sidebar layout and modal workflows

## Project structure

- `backend/` - Node.js, Express, TypeScript, Mongoose, JWT, bcrypt, express-validator
- `frontend/` - React, TypeScript, Tailwind, React Router, React Hook Form, Zod, Recharts

## Environment variables

Backend `.env`:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/servicehive
JWT_SECRET=change-me
JWT_EXPIRES_IN=1d
```

Frontend `.env`:

```env
VITE_API_BASE=http://localhost:4000
```

## Run locally

Backend:

```bash
cd "ServiceHive Project/backend"
npm install
npm run dev
```

Frontend:

```bash
cd "ServiceHive Project/frontend"
npm install
npm run dev
```

## Test and build

Backend:

```bash
cd "ServiceHive Project/backend"
npm test
npm run build
```

Frontend:

```bash
cd "ServiceHive Project/frontend"
npm test
npm run build
```

## API highlights

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`
- `GET /api/leads`
- `POST /api/leads`
- `GET /api/leads/:id`
- `PUT /api/leads/:id`
- `PUT /api/leads/:id/assign`
- `POST /api/leads/:id/notes`
- `GET /api/leads/:id/notes`
- `POST /api/leads/:id/followups`
- `GET /api/dashboard/stats`
- `GET /api/dashboard/charts`
- `GET /api/followups/today`
- `GET /api/followups/upcoming`

## Notes

- Backend Swagger UI is available at `http://localhost:4000/docs`.
- The frontend expects the backend API at `http://localhost:4000` unless `VITE_API_BASE` is set.

