# Task Tracker

A full-stack MERN application for managing personal tasks. It provides secure authentication, a private task list for every user, and tools to search, filter, sort and track work.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [API reference](#api-reference)
- [Design decisions](#design-decisions)
- [Limitations and future work](#limitations-and-future-work)

## Features

- **Secure authentication:** registration and login using JWT, with passwords hashed by bcrypt
- **Private workspaces:** each user can access only their own tasks
- **Task management:** create, view, edit and delete tasks
- **Search and filtering:** search by title and filter by status or priority
- **Sorting and pagination:** order tasks by due date and browse them page by page
- **Status summary:** see the number of tasks in each status
- **Reliable feedback:** input validation, clear error messages and loading states
- **Responsive design:** a layout that adapts to mobile screens

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |

## Project structure

    client/          React app
    server/
      src/
        models/      User and Task schemas
        routes/      Auth and task endpoints
        middleware/  Token verification
        index.js     App entry point

## Getting started

Run the backend and frontend in two separate terminals.

Prerequisites: Node.js 18.11 or later, and MongoDB (local or Atlas).

### 1. Backend

    cd server
    npm install
    cp .env.example .env
    npm run dev

| Variable | Description |
|---|---|
| PORT | API port (default 5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Long random string used to sign tokens |
| CLIENT_URL | Frontend address allowed by CORS |

### 2. Frontend (second terminal)

    cd client
    npm install
    cp .env.example .env
    npm run dev

Open http://localhost:5173. There is no preset login: choose "Create an account" and register with sample details (password of 8 or more characters).

## API reference

Errors are returned as JSON in the form `{ "message": "..." }`, with status 400 (invalid input), 401 (not authenticated), 404 (not found), 409 (email already registered) or 500 (server error).

Base URL: `http://localhost:5000/api`. Task routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Create an account |
| POST | /auth/login | Log in and receive a token |
| GET | /tasks | List tasks |
| POST | /tasks | Create a task |
| GET | /tasks/stats | Task count per status |
| GET | /tasks/:id | Get a task |
| PATCH | /tasks/:id | Update a task |
| DELETE | /tasks/:id | Delete a task |

List query parameters: `search`, `status` (todo, in-progress, done), `priority` (low, medium, high), `order` (asc, desc), `page`, `limit` (maximum 50).

## Design decisions

- **Ownership:** every task query filters by the logged-in user, so another user's task returns 404.
- **Safe updates:** only allowed fields are copied from requests, so the owner cannot be changed.
- **Indexing:** a compound index on `user` and `dueDate` supports the main list query.
- **Search:** input is escaped before being used in a regular expression.

## Limitations and future work

- No automated tests; testing was manual.
- The token is stored in localStorage; an httpOnly cookie would be safer in production.
- No rate limiting on authentication routes.
- The app is not deployed.
