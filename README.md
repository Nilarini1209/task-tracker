# Task Tracker

A MERN app where each user registers, logs in and manages their own tasks.

## Setup

Requirements: Node.js 18.11 or later, and MongoDB (local or Atlas).

Backend:

    cd server
    npm install
    cp .env.example .env    # set MONGO_URI and JWT_SECRET
    npm run dev

Frontend (in a second terminal):

    cd client
    npm install
    cp .env.example .env
    npm run dev

Open http://localhost:5173.

## API endpoints

Base URL: `http://localhost:5000/api`. Task routes need `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| POST | /auth/register | Create an account (name, email, password of 8+ characters) |
| POST | /auth/login | Log in and get a token |
| GET | /tasks | List tasks. Query: search, status, priority, order (asc/desc), page, limit (max 50) |
| POST | /tasks | Create a task |
| GET | /tasks/stats | Number of tasks per status |
| GET | /tasks/:id | Get one task |
| PATCH | /tasks/:id | Update a task |
| DELETE | /tasks/:id | Delete a task |

Status: `todo`, `in-progress`, `done`. Priority: `low`, `medium`, `high`.

## Decisions

- Passwords are hashed with bcrypt. JWTs expire after one day.
- Every task query filters by the logged-in user, so other users' tasks return 404.
- Only listed fields are copied from request bodies, so a client cannot set the task owner.
- An index on `user` and `dueDate` supports the main list query.
- Search text is escaped before it is used in a regular expression.

## Not done / limitations

- No automated tests; the app was tested manually.
- The token is kept in localStorage; an httpOnly cookie would be safer in production.
- No rate limiting on login.
- Not deployed.
