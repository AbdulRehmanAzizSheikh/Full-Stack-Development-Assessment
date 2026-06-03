# Team Task Manager - Full Stack Application

**A modern, secure web application for managing teams and tasks efficiently** 🎯

![License](https://img.shields.io/badge/license-MIT-green)
![Node.js](https://img.shields.io/badge/Node.js-v18+-green)
![React](https://img.shields.io/badge/React-v18+-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v13+-blue)

## 🌟 Features

### Core Features

- ✅ **Secure Authentication** - Register/Login with bcrypt password hashing
- ✅ **Team Management** - Create, update, and delete teams
- ✅ **Task Management** - Create, assign, and manage tasks within teams
- ✅ **Member Management** - Add members to teams with role-based access
- ✅ **Task Filtering** - Filter tasks by team, status, or assignee
- ✅ **Responsive UI** - Clean, modern interface with Tailwind CSS
- ✅ **Session Management** - Secure HTTP-only cookies with PostgreSQL session store

### Security Features

- 🔒 **Password Hashing** - Bcrypt with salt rounds
- 🔒 **Input Validation** - Joi schema validation on all inputs
- 🔒 **CORS Protection** - Configured for frontend-backend communication
- 🔒 **Auth Middleware** - Protect all non-auth routes
- 🔒 **HTTP-only Cookies** - Prevent XSS attacks
- 🔒 **SQL Injection Prevention** - Parameterized queries with pg library

### Bonus Features

- 📧 **Email Invitations** - Invite team members via email (stubbed with Nodemailer)
- 👤 **Role-based Access** - Owner, member roles with proper authorization
- 📅 **Task Status Tracking** - Pending, In Progress, Completed statuses
- ⭐ **Priority Levels** - Low, Medium, High task priorities
- 📊 **Dashboard** - Overview of teams and tasks

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Security Practices](#security-practices)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🛠️ Tech Stack

### Backend

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js (v5.2+)
- **Authentication**: Passport.js with Local Strategy
- **Database**: PostgreSQL (v13+)
- **Session Management**: express-session with connect-pg-simple
- **Validation**: Joi (v18+)
- **Password Hashing**: bcrypt (v6+)
- **CORS**: cors middleware
- **Email**: Nodemailer (optional)

### Frontend

- **Framework**: React (v18+)
- **Build Tool**: Vite (v5+)
- **Styling**: Tailwind CSS (v3.4+)
- **Routing**: React Router (v6+)
- **HTTP Client**: Axios
- **CSS Processor**: PostCSS with Autoprefixer

### Database

- **Primary DB**: PostgreSQL (Cloud or Local)
- **Session Store**: PostgreSQL
- **Hosting**: Google Cloud Platform (or any cloud provider)

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v13 or higher) - [Download](https://www.postgresql.org/)
- **npm** or **yarn** - Package manager
- **Git** - Version control - [Download](https://git-scm.com/)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/team-task-manager.git
cd team-task-manager
```

### 2. Setup Backend

```bash
cd server

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Fill in your environment variables
# Edit .env with your database URL and other settings
nano .env
```

### 3. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install
```

## 🗄️ Database Setup

### Option 1: Local PostgreSQL

1. **Create a new database:**

```bash
createdb team_task_manager
```

2. **Run the SQL setup script:**

```bash
psql -U postgres -d team_task_manager -f ../docs/DATABASE_SETUP.sql
```

3. **Update your .env file:**

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/team_task_manager
```

### Option 2: Cloud Database (Google Cloud SQL / Neon)

1. Create a PostgreSQL database on Google Cloud SQL or Neon
2. Get the connection string
3. Update your `.env` file with the connection string

```env
DATABASE_URL=postgresql://user:password@cloud-host:5432/team_task_manager
```

4. Run the SQL setup script on your cloud database:

```bash
psql [CONNECTION_STRING] -f docs/DATABASE_SETUP.sql
```

## 🔧 Environment Configuration

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/team_task_manager

# Server
PORT=5000
NODE_ENV=development
SESSION_SECRET=your_super_secret_session_key_here_change_this

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Email (Optional)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# CORS
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)

The frontend uses the Vite proxy configuration. Update `frontend/vite.config.js` if needed:

```javascript
proxy: {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true,
  }
}
```

## ▶️ Running the Application

### Start Backend (Terminal 1)

```bash
cd server
npm run dev
```

Backend will run on: `http://localhost:5000`

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Frontend will run on: `http://localhost:3000`

### Production Build

```bash
# Backend - No build needed for Node.js
npm run start

# Frontend
npm run build
npm run preview
```

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

See [API Documentation](docs/API_DOCUMENTATION.md) for complete API reference.

### Quick Examples

#### Register

```http
POST /auth/create-account
{
  "name": "Ali Khan",
  "username": "alikhan",
  "email": "ali@example.com",
  "password": "password123"
}
```

#### Login

```http
POST /auth/login
{
  "email": "ali@example.com",
  "password": "password123"
}
```

#### Create Team

```http
POST /teams
{
  "name": "Development Team",
  "description": "Core dev team"
}
```

#### Create Task

```http
POST /tasks
{
  "title": "Setup database",
  "description": "Configure PostgreSQL",
  "team_id": 1,
  "priority": "high",
  "status": "pending"
}
```

## 📁 Project Structure

```
team-task-manager/
├── server/
│   ├── index.js                 # Entry point
│   ├── package.json            # Backend dependencies
│   ├── .env.example            # Environment template
│   ├── .gitignore             # Git ignore file
│   └── src/
│       ├── app.js             # Express app setup
│       ├── config/
│       │   ├── db.js          # Database connection
│       │   └── passport.js    # Passport configuration
│       ├── controllers/
│       │   ├── auth/
│       │   │   ├── createAccount.js
│       │   │   ├── login.js
│       │   │   └── logout.js
│       │   ├── team/
│       │   │   └── teamController.js
│       │   └── task/
│       │       └── taskController.js
│       ├── middlewares/
│       │   └── auth.js        # Authentication middleware
│       └── routes/
│           ├── authRoutes.js
│           ├── teamRoutes.js
│           └── taskRoutes.js
│
├── frontend/
│   ├── package.json           # Frontend dependencies
│   ├── vite.config.js        # Vite configuration
│   ├── tailwind.config.js    # Tailwind configuration
│   ├── postcss.config.js     # PostCSS configuration
│   ├── index.html            # HTML entry point
│   ├── .gitignore           # Git ignore file
│   └── src/
│       ├── main.jsx          # React entry point
│       ├── App.jsx           # Main component
│       ├── index.css         # Global styles
│       ├── components/
│       │   └── Navbar.jsx    # Navigation bar
│       └── pages/
│           ├── Login.jsx     # Login page
│           ├── Register.jsx  # Registration page
│           ├── Dashboard.jsx # Dashboard page
│           ├── Teams.jsx     # Teams page
│           └── Tasks.jsx     # Tasks page
│
├── docs/
│   ├── DATABASE_SETUP.sql        # Database schema
│   ├── API_DOCUMENTATION.md      # API docs
│   ├── SETUP_INSTRUCTIONS.md     # Setup guide
│   └── DEPLOYMENT.md             # Deployment guide
│
├── README.md                 # This file
└── .gitignore               # Root git ignore
```

## 🔐 Security Practices

### 1. **Password Hashing**

- All passwords are hashed using bcrypt with 10 salt rounds
- Never stored in plain text

### 2. **Input Validation**

- All user inputs validated with Joi schemas
- SQL injection prevention through parameterized queries

### 3. **Authentication**

- Session-based authentication with Passport.js
- HTTP-only cookies to prevent XSS attacks
- Session stored in PostgreSQL (secure storage)

### 4. **Authorization**

- Middleware to protect non-auth routes
- Role-based access control (Owner, Member)
- Only owners/creators can modify resources

### 5. **CORS Configuration**

- CORS enabled only for frontend URL
- Credentials included in requests

### 6. **Environment Variables**

- All sensitive data in .env file
- `.env` added to .gitignore
- Use `.env.example` as template

## 🌐 Deployment

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Google Cloud

```bash
# Backend to Cloud Run
gcloud run deploy task-manager --source .

# Frontend to Firebase
firebase deploy
```

## 📖 Documentation

- [Setup Instructions](docs/SETUP_INSTRUCTIONS.md) - Detailed setup guide
- [API Documentation](docs/API_DOCUMENTATION.md) - Complete API reference
- [Database Schema](docs/DATABASE_SETUP.sql) - SQL setup script
- [Deployment Guide](docs/DEPLOYMENT.md) - Production deployment

## 🤝 Contributing

Contributions are welcome! Here's how to contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support, open an issue on GitHub or contact: support@tasksmanager.com

---

**Made with ❤️ for efficient team management**
