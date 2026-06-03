# Quick Start Guide

## 🚀 Get Started in 5 Minutes

This guide will help you run the Team Task Manager locally.

## Prerequisites

- Node.js (v18+)
- PostgreSQL (v13+)
- Git

## Installation & Running

### 1. Backend Setup (Terminal 1)

```bash
cd server
npm install
cp .env.example .env

# Edit .env with your database URL
# Example: DATABASE_URL=postgresql://postgres:password@localhost:5432/team_task_manager

npm run dev
```

✅ Backend running at: http://localhost:5000

### 2. Database Setup (Once)

```bash
# Create database
createdb team_task_manager

# Run setup from project root
psql -U postgres -d team_task_manager -f docs/DATABASE_SETUP.sql
```

### 3. Frontend Setup (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at: http://localhost:3000

## First Steps

1. Open http://localhost:3000
2. Click "Register" and create an account
3. Login with your credentials
4. Create a team
5. Create tasks in the team
6. Invite team members

## Key Files

### Backend

- `server/src/app.js` - Express server setup
- `server/src/routes/` - API endpoints
- `server/src/controllers/` - Business logic
- `docs/DATABASE_SETUP.sql` - Database schema

### Frontend

- `frontend/src/App.jsx` - Main React component
- `frontend/src/pages/` - Page components
- `frontend/src/components/` - Reusable components

## API Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/create-account \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ali Khan",
    "username": "alikhan",
    "email": "ali@example.com",
    "password": "password123"
  }'
```

### Create Team

```bash
curl -X POST http://localhost:5000/api/teams \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Development Team",
    "description": "Core dev team"
  }'
```

## Environment Variables (.env)

```env
DATABASE_URL=postgresql://user:password@localhost:5432/team_task_manager
PORT=5000
NODE_ENV=development
SESSION_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:3000
```

## Troubleshooting

### Port Already in Use

```bash
# Change PORT in .env or kill process
# For port 5000: lsof -ti:5000 | xargs kill -9
```

### Database Connection Error

```bash
# Ensure PostgreSQL is running
brew services start postgresql  # Mac
# or start PostgreSQL service on Windows
```

### Module Not Found

```bash
cd server && npm install
cd frontend && npm install
```

## Next Steps

1. Read [Setup Instructions](docs/SETUP_INSTRUCTIONS.md)
2. Review [API Documentation](docs/API_DOCUMENTATION.md)
3. Check [Deployment Guide](docs/DEPLOYMENT.md)

## File Structure

```
project/
├── server/               # Node.js backend
│   ├── src/
│   │   ├── app.js
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── middlewares/
│   └── package.json
├── frontend/             # React frontend
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── App.jsx
│   └── package.json
└── docs/                 # Documentation
    ├── DATABASE_SETUP.sql
    ├── API_DOCUMENTATION.md
    └── DEPLOYMENT.md
```

## Security Features

✅ Password hashing (bcrypt)
✅ Session management (HTTP-only cookies)
✅ Input validation (Joi)
✅ CORS protection
✅ Authentication middleware
✅ Role-based access control

---

**Need help?** Check the full [README](README.md) or [documentation](docs/)
