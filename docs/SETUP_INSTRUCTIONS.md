# Setup Instructions

## Quick Start Guide

This guide will help you set up the Team Task Manager application on your local machine.

## Prerequisites

Ensure you have installed:

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **PostgreSQL** v13+ ([Download](https://www.postgresql.org/))
- **Git** ([Download](https://git-scm.com/))

## Step-by-Step Setup

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/team-task-manager.git
cd team-task-manager
```

### 2. Backend Setup

```bash
cd server

# Install npm dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# Update DATABASE_URL, SESSION_SECRET, etc.
```

**Sample .env:**

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/team_task_manager
PORT=5000
NODE_ENV=development
SESSION_SECRET=your-super-secret-key-change-this
FRONTEND_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
```

### 3. Database Setup

#### Option A: Local PostgreSQL

```bash
# Create database
createdb team_task_manager

# Run SQL setup (from project root)
psql -U postgres -d team_task_manager -f docs/DATABASE_SETUP.sql

# Verify tables were created
psql -U postgres -d team_task_manager -c "\dt"
```

#### Option B: Cloud Database (Google Cloud SQL / Neon)

1. Create PostgreSQL database on cloud provider
2. Get connection string
3. Update DATABASE_URL in .env
4. Run migrations:

```bash
psql [CONNECTION_STRING] -f docs/DATABASE_SETUP.sql
```

### 4. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

### 5. Run Application

**Terminal 1 - Backend:**

```bash
cd server
npm run dev
```

✅ Backend running at `http://localhost:5000`

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

✅ Frontend running at `http://localhost:3000`

## Testing the Application

1. Open http://localhost:3000 in your browser
2. Click "Register" and create a new account
3. Login with your credentials
4. Create a team
5. Create tasks within the team
6. Invite team members

## Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution**: Ensure PostgreSQL is running

```bash
# Mac/Linux
brew services start postgresql

# Windows
# Start PostgreSQL service from Services application
```

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution**: Change PORT in .env or kill process using the port

### Module Not Found

```
Error: Cannot find module 'express'
```

**Solution**: Run npm install in the respective directory

```bash
cd server && npm install
```

### CORS Error

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution**: Ensure FRONTEND_URL in backend .env matches your frontend URL

## Environment Variables

### Required for Backend

| Variable       | Description                  | Example                                  |
| -------------- | ---------------------------- | ---------------------------------------- |
| DATABASE_URL   | PostgreSQL connection string | postgresql://user:pass@localhost:5432/db |
| PORT           | Backend port                 | 5000                                     |
| NODE_ENV       | Environment                  | development or production                |
| SESSION_SECRET | Session encryption key       | your-secret-key-here                     |
| FRONTEND_URL   | Frontend URL                 | http://localhost:3000                    |

### Optional

| Variable    | Description               | Default               |
| ----------- | ------------------------- | --------------------- |
| EMAIL_USER  | Gmail for sending invites | (optional)            |
| EMAIL_PASS  | Gmail app password        | (optional)            |
| CORS_ORIGIN | CORS allowed origin       | http://localhost:3000 |

## Production Deployment

### Build Frontend

```bash
cd frontend
npm run build
```

Output will be in `frontend/dist/`

### Build Backend

Backend doesn't need building for production

```bash
cd server
npm install --production
npm start
```

### Deploy to Google Cloud

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed steps

## Using the Application

### Authentication Flow

1. **Register** → Create new account
2. **Login** → Get authenticated session
3. **Access Protected Routes** → Use authenticated session

### Teams

1. Create a team
2. Invite members by email
3. Members accept invitation to join
4. Manage team settings (name, description)
5. Delete team (owner only)

### Tasks

1. Create tasks in your teams
2. Assign tasks to team members
3. Set priority (Low, Medium, High)
4. Track status (Pending, In Progress, Completed)
5. Filter tasks by team or status
6. Update or delete tasks

## Common Commands

```bash
# Backend
npm run dev          # Development mode with auto-reload
npm start           # Production mode
npm test            # Run tests (if available)

# Frontend
npm run dev         # Development server
npm run build       # Build for production
npm run preview     # Preview production build
```

## Need Help?

- Check [API Documentation](API_DOCUMENTATION.md)
- Review [Database Schema](DATABASE_SETUP.sql)
- Open an issue on GitHub
- Check existing issues for solutions

## Next Steps

1. ✅ Setup complete!
2. 📖 Read [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
3. 🚀 Ready to deploy? Check [DEPLOYMENT.md](DEPLOYMENT.md)
4. 🤝 Want to contribute? Check CONTRIBUTING.md

---

**Happy coding!** 🚀
