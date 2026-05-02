# Team Task Manager

A minimalistic full-stack task manager featuring Role-Based Access Control (RBAC).

## Features

- **Admin**: Create projects, create tasks, assign tasks.
- **Member**: View assigned projects, update task status (TODO, IN PROGRESS, DONE).

## Local Development

1. **Backend**:
   - `cd backend`
   - `npm install`
   - Set `DATABASE_URL` in a `.env` file (PostgreSQL).
   - `npx prisma db push`
   - `npm start`
2. **Frontend**:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Deployment via Railway

1. Push this repository to GitHub.
2. Go to Railway, create a new project, and add a **PostgreSQL** database.
3. Deploy the **Backend** folder as a service. Railway will auto-inject `DATABASE_URL`.
4. Deploy the **Frontend** folder as a static site/Node service, ensuring you add an environment variable `VITE_API_URL` pointing to your deployed backend URL.
