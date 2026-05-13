# AI Ticket System

AI Ticket System is a full-stack ticket management platform that combines a Node.js backend, a React frontend, and AI-powered automation for ticket analysis and assignment.

This repository contains:

- the Express + MongoDB backend
- the React + Vite frontend inside `AI-TICKET-FRONTEND/`
- Inngest workflows for async processing
- optional Gemini-based AI enrichment
- optional email notifications

## Features

- JWT authentication
- first admin bootstrap flow
- user signup and login
- role-based access control
- ticket creation and tracking
- AI-generated summaries and helpful notes
- automatic skill-based moderator assignment
- admin user management
- ticket stats by status and priority
- email notifications for signup and assignment

## Tech Stack

- Node.js
- Express
- MongoDB
- Mongoose
- React
- Vite
- Tailwind CSS
- DaisyUI
- Inngest
- Gemini
- Nodemailer

## Repository Structure

```text
AI-TICKET-SYSTEM/
├── AI-TICKET-FRONTEND/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── controller/
├── inngest/
├── middlewares/
├── models/
├── routes/
├── scripts/
├── utils/
├── .env.example
├── index.js
├── package.json
└── readme.md
```

## How It Works

### Authentication

- users sign up with email, password, and optional skills
- login returns a JWT token
- protected API routes require `Authorization: Bearer <token>`

### Admin bootstrap

- if no admin exists, the frontend can call `/api/auth/bootstrap-admin`
- this creates the first admin account

### Ticket flow

1. an authenticated user creates a ticket
2. the backend stores it in MongoDB
3. an Inngest event is emitted
4. the ticket is analyzed by AI if Gemini is configured
5. the system estimates priority and related skills
6. the best matching moderator is assigned
7. an assignment email can be sent

## User Roles

### User

- can create tickets
- can view their own tickets

### Moderator

- can see assigned tickets
- can update tickets assigned to them

### Admin

- can see all tickets
- can update assignee and priority
- can delete tickets
- can manage users, roles, and skills

## Backend Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file from `.env.example`.

```env
PORT=3000
MONGO_URL=mongodb://localhost:27017/ai-ticket-system
JWT_SECRET=replace-with-a-secure-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!
ADMIN_SKILLS=Node.js,React,MongoDB
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
MAILTRAP_SMTP_HOST=
MAILTRAP_SMTP_PORT=
MAILTRAP_SMTP_USER=
MAILTRAP_SMTP_PASS=
```

### 3. Start the backend

```bash
npm run dev
```

Backend default URL:

```text
http://localhost:3000
```

## Frontend Setup

### 1. Open the frontend folder

```bash
cd AI-TICKET-FRONTEND
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure frontend environment

Create `.env` from `.env.example`.

```env
VITE_SERVER_URL=http://localhost:3000/api
```

### 4. Start the frontend

```bash
npm run dev
```

Frontend default URL:

```text
http://localhost:5173
```

## Run the Full App

Start the backend:

```bash
npm run dev
```

Start the frontend in another terminal:

```bash
cd AI-TICKET-FRONTEND
npm run dev
```

Then:

- open the frontend in the browser
- visit `/setup-admin` if no admin exists yet
- create the first admin
- start creating and managing tickets

## Scripts

### Backend

- `npm run dev` - start backend with nodemon
- `npm run seed:admin` - seed or update an admin user from env values

### Frontend

- `npm run dev` - start Vite dev server
- `npm run build` - build frontend
- `npm run preview` - preview production build

## API Endpoints

### Auth

- `GET /api/auth/admin-status`
- `POST /api/auth/bootstrap-admin`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/update-user`
- `PUT /api/auth/update`
- `GET /api/auth/me`
- `GET /api/auth/users`

### Tickets

- `GET /api/tickets/stats`
- `GET /api/tickets`
- `GET /api/tickets/:id`
- `POST /api/tickets`
- `PUT /api/tickets/:id`
- `DELETE /api/tickets/:id`

### Inngest

- `POST /api/inngest`

## Environment Variables

### Required for backend

- `MONGO_URL`
- `JWT_SECRET`

### Optional but recommended

- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `MAILTRAP_SMTP_HOST`
- `MAILTRAP_SMTP_PORT`
- `MAILTRAP_SMTP_USER`
- `MAILTRAP_SMTP_PASS`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_SKILLS`

### Required for frontend

- `VITE_SERVER_URL`

## AI Automation

When `GEMINI_API_KEY` is available, the ticket workflow can enrich tickets with:

- a short summary
- priority estimation
- helpful notes for moderators
- related technical skills

If Gemini is not configured, ticket creation still works normally. The AI enrichment step is simply skipped.

## Email Notifications

When SMTP values are configured:

- welcome emails can be sent after signup
- assignment emails can be sent to moderators

If SMTP values are not set, the app logs a warning and continues without failing the main flow.

## Data Models

### User

- `email`
- `password`
- `skills`
- `role`
- `createdAt`

### Ticket

- `title`
- `description`
- `status`
- `createdBy`
- `assignedTo`
- `priority`
- `deadline`
- `summary`
- `helpfulNotes`
- `relatedSkills`
- `createdAt`
- `updatedAt`

## Security Notes

- never commit `.env`
- use a strong JWT secret
- use secure production database credentials
- protect Gemini and SMTP secrets

## Known Notes

- the current frontend API base comes from `VITE_SERVER_URL`
- the current frontend entrypoint is `AI-TICKET-FRONTEND/src/main.jsx`
- there are no automated tests configured yet

## Future Improvements

- add unit and integration tests
- add ticket comments and attachments
- improve validation and error handling
- add refresh tokens
- add better moderator matching logic
- add Docker deployment support

## License

No license file is included yet.
