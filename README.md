# Graduate Job & Internship Tracker

A full-stack MERN web application built for Maynooth University's Internet Solutions Engineering module. It helps computer science students track, manage, and analyse their graduate job and internship applications in one place.

## Team

| Name | Role | GitLab |
|------|------|--------|
| Snehan | Backend Lead & Team Lead | @p260083 |
| Vishnu | Frontend Developer | @p260075 |
| Kessiya | Database & DevOps Engineer | @p260097 |

## Tech Stack

- **Frontend:** React.js (Vite), React Router DOM, Recharts, Axios
- **Backend:** Node.js, Express.js, JWT Authentication
- **Database:** MongoDB Atlas (free tier), Mongoose ODM
- **Deployment:** Docker, Docker Compose, nginx
- **External APIs:** RemoteOK API, RestCountries API

## Features

- Register and login with JWT authentication
- Track job applications through a full pipeline (Applied → Interview → Offer → Accepted/Rejected)
- Add timestamped notes to each application
- Browse live remote job listings from RemoteOK API
- Track any job listing directly into your applications
- Location dropdown populated from RestCountries API
- Analytics dashboard with pie and bar charts using Recharts
- Admin dashboard with user management and platform statistics
- Two account types: Regular User and Admin

## Prerequisites

- Docker Desktop installed and running
- Git installed

## Quick Start (Docker)

This application runs entirely in Docker. No Node.js installation required.

**1. Clone the repository:**

```bash
git clone https://gitlab.cs.nuim.ie/p260083/graduate-job-internship-tracker.git
cd graduate-job-internship-tracker
```

**2. Create the environment file:**

```bash
cp server/.env.example server/.env
```

Then open `server/.env` and fill in your values:
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
REMOTEOK_API_URL=https://remoteok.com/api
COUNTRIES_API_URL=https://restcountries.com/v3.1/all
CLIENT_URL=http://localhost:3000
NODE_ENV=development

**3. Start the application:**

```bash
docker compose up --build
```

**4. Open in browser:**

- Frontend: http://localhost:3000
- Backend health check: http://localhost:5000/health

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| MONGO_URI | MongoDB Atlas connection string | mongodb+srv://... |
| JWT_SECRET | Secret key for signing JWT tokens | any long random string |
| JWT_EXPIRES_IN | Token expiry duration | 7d |
| PORT | Backend server port | 5000 |
| REMOTEOK_API_URL | RemoteOK API endpoint | https://remoteok.com/api |
| COUNTRIES_API_URL | RestCountries API endpoint | https://restcountries.com/v3.1/all |
| CLIENT_URL | Frontend URL for CORS | http://localhost:3000 |
| NODE_ENV | Environment mode | development |

## Creating an Admin Account

1. Register a new account through the UI
2. Go to MongoDB Atlas → Browse Collections → graduatetracker → users
3. Find your user document and change `role` from `"user"` to `"admin"`
4. Log in again — the Admin link will appear in the navbar

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register new user |
| POST | /api/auth/login | No | Login and get JWT token |
| GET | /api/auth/me | Yes | Get current user |
| GET | /api/jobs | Yes | Get all user's applications |
| POST | /api/jobs | Yes | Create new application |
| PUT | /api/jobs/:id | Yes | Update application |
| DELETE | /api/jobs/:id | Yes | Delete application |
| POST | /api/jobs/:id/notes | Yes | Add note to application |
| DELETE | /api/jobs/:id/notes/:noteId | Yes | Delete note |
| GET | /api/external/jobs | Yes | Fetch live RemoteOK listings |
| GET | /api/external/countries | Yes | Fetch country list |
| GET | /api/admin/users | Admin | Get all users |
| GET | /api/admin/stats | Admin | Get platform statistics |
| PUT | /api/admin/users/:id/promote | Admin | Promote/demote user |

## Design Patterns

- **MVC** — Models (Mongoose), Views (React), Controllers (Express)
- **Singleton** — Single MongoDB connection reused across all requests
- **Repository** — Database access abstracted through Mongoose models
- **Middleware Chain** — helmet, morgan, cors, JWT auth in Express pipeline
- **Observer** — React Context API for global authentication state

## Project Structure
graduate-job-internship-tracker/
├── server/                 # Express.js backend
│   ├── config/             # DB connection, logger
│   ├── controllers/        # Business logic
│   ├── middleware/         # JWT auth, admin guard
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API route definitions
│   └── server.js           # Entry point
├── client/                 # React.js frontend
│   ├── src/
│   │   ├── components/     # Navbar, ProtectedRoute
│   │   ├── context/        # AuthContext
│   │   └── pages/          # All page components
│   ├── Dockerfile
│   └── nginx.conf
├── docs/                   # Architecture diagrams, API docs
├── docker-compose.yml
└── README.md

## Stopping the Application

```bash
docker compose down
```