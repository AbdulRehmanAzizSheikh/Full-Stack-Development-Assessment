# API Documentation

Complete API reference for Team Task Manager

## Base URL

```
http://localhost:5000/api
```

## Authentication

All endpoints except `/auth/create-account` and `/auth/login` require authentication.

Authentication is handled via **HTTP-only cookies** with session-based authentication.

### Authentication Status: ✅ Authenticated

The user's session is automatically included in requests via cookies.

## Response Format

### Success Response

```json
{
  "message": "Success message",
  "data": {}
}
```

### Error Response

```json
{
  "message": "Error message"
}
```

---

## 🔐 Authentication Endpoints

### 1. Register User

Create a new user account

```http
POST /auth/create-account
Content-Type: application/json

{
  "name": "Ali Khan",
  "username": "alikhan",
  "email": "ali@example.com",
  "password": "password123"
}
```

**Response: 201 Created**

```json
{
  "message": "User successfully register ho gaya! 🎉",
  "user": {
    "id": 1,
    "name": "Ali Khan",
    "username": "alikhan",
    "email": "ali@example.com"
  }
}
```

**Validation Rules:**

- `name`: Required, string
- `username`: Required, unique, string
- `email`: Required, unique, valid email
- `password`: Required, minimum 8 characters recommended

---

### 2. Login User

Authenticate and create a session

```http
POST /auth/login
Content-Type: application/json

{
  "email": "ali@example.com",
  "password": "password123"
}
```

**Response: 200 OK**

```json
{
  "message": "Login kamyab raha! 🎉",
  "user": {
    "id": 1,
    "name": "Ali Khan",
    "username": "alikhan",
    "email": "ali@example.com"
  }
}
```

**Error Cases:**

- `400`: Email not found
- `400`: Incorrect password
- `500`: Server error

---

### 3. Logout User

Destroy user session

```http
POST /auth/logout
Authorization: Required
```

**Response: 200 OK**

```json
{
  "message": "Logout successful! Phir milenge bhai! 👋"
}
```

---

## 👥 Team Endpoints

### 1. Create Team

```http
POST /teams
Authorization: Required
Content-Type: application/json

{
  "name": "Development Team",
  "description": "Core development and infrastructure team"
}
```

**Response: 201 Created**

```json
{
  "message": "Team kamyabi se ban gayi hai! 🚀",
  "team": {
    "id": 1,
    "name": "Development Team",
    "description": "Core development and infrastructure team",
    "owner_id": 1,
    "created_at": "2025-06-01T10:00:00Z",
    "updated_at": "2025-06-01T10:00:00Z"
  }
}
```

**Validation:**

- `name`: Required, non-empty string
- `description`: Optional

---

### 2. Get All Teams

Retrieve all teams (user is member of)

```http
GET /teams
Authorization: Required
```

**Response: 200 OK**

```json
[
  {
    "id": 1,
    "name": "Development Team",
    "description": "Core dev team",
    "owner_id": 1,
    "created_at": "2025-06-01T10:00:00Z",
    "updated_at": "2025-06-01T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Marketing Team",
    "description": "Marketing and campaigns",
    "owner_id": 2,
    "created_at": "2025-06-02T10:00:00Z",
    "updated_at": "2025-06-02T10:00:00Z"
  }
]
```

---

### 3. Get Team by ID

```http
GET /teams/:id
Authorization: Required
```

**Parameters:**

- `id` (path): Team ID (integer)

**Response: 200 OK**

```json
{
  "id": 1,
  "name": "Development Team",
  "description": "Core dev team",
  "owner_id": 1,
  "created_at": "2025-06-01T10:00:00Z",
  "updated_at": "2025-06-01T10:00:00Z"
}
```

**Error Cases:**

- `404`: Team not found
- `403`: Not a member of this team

---

### 4. Update Team

Update team details (owner only)

```http
PUT /teams/:id
Authorization: Required
Content-Type: application/json

{
  "name": "Updated Team Name",
  "description": "Updated description"
}
```

**Response: 200 OK**

```json
{
  "message": "Team successfully update ho gayi! ✏️",
  "team": {
    "id": 1,
    "name": "Updated Team Name",
    "description": "Updated description",
    "owner_id": 1,
    "created_at": "2025-06-01T10:00:00Z",
    "updated_at": "2025-06-01T11:30:00Z"
  }
}
```

**Restrictions:**

- Only team owner can update
- `name` is required if updating

---

### 5. Delete Team

Delete a team (owner only)

```http
DELETE /teams/:id
Authorization: Required
```

**Response: 200 OK**

```json
{
  "message": "Team kamyabi se delete ho gayi! 🗑️"
}
```

**Restrictions:**

- Only team owner can delete
- All associated tasks and members will be deleted

---

### 6. Invite Team Member

Send invitation to join team

```http
POST /teams/invite
Authorization: Required
Content-Type: application/json

{
  "teamId": 1,
  "email": "newmember@example.com"
}
```

**Response: 200 OK**

```json
{
  "message": "Invite successfully saved! Email aur Notification dono bhej di gayi hain. 🚀"
}
```

**Features:**

- Sends email invitation
- Creates notification if user exists
- Prevents duplicate invitations

---

### 7. Join Team

Accept team invitation

```http
POST /teams/join
Authorization: Required
Content-Type: application/json

{
  "teamId": 1,
  "email": "youremail@example.com"
}
```

**Response: 200 OK**

```json
{
  "message": "Mubarak ho bhai! Tum kamyabi se team me join ho gaye ho. 🤝"
}
```

**Validation:**

- Email must match logged-in user's email
- Pending invitation must exist

---

## 📋 Task Endpoints

### 1. Create Task

```http
POST /tasks
Authorization: Required
Content-Type: application/json

{
  "title": "Setup database",
  "description": "Configure PostgreSQL and initialize schema",
  "team_id": 1,
  "assigned_to": 2,
  "status": "pending",
  "priority": "high",
  "due_date": "2025-06-15T23:59:59Z"
}
```

**Response: 201 Created**

```json
{
  "message": "Task successfully create ho gaya! 🎯",
  "task": {
    "id": 1,
    "title": "Setup database",
    "description": "Configure PostgreSQL and initialize schema",
    "team_id": 1,
    "created_by": 1,
    "assigned_to": 2,
    "status": "pending",
    "priority": "high",
    "due_date": "2025-06-15T23:59:59Z",
    "created_at": "2025-06-01T10:00:00Z",
    "updated_at": "2025-06-01T10:00:00Z"
  }
}
```

**Validation:**

- `title`: Required, min 3, max 255 characters
- `team_id`: Required, must exist
- `status`: "pending", "in_progress", "completed"
- `priority`: "low", "medium", "high"

---

### 2. Get All Tasks

Retrieve tasks with optional filters

```http
GET /tasks?team_id=1&status=pending&assigned_to=2
Authorization: Required
```

**Query Parameters:**

- `team_id` (optional): Filter by team
- `status` (optional): "pending", "in_progress", "completed"
- `assigned_to` (optional): Filter by assignee user ID

**Response: 200 OK**

```json
[
  {
    "id": 1,
    "title": "Setup database",
    "description": "Configure PostgreSQL",
    "team_id": 1,
    "created_by": 1,
    "assigned_to": 2,
    "status": "pending",
    "priority": "high",
    "creator_name": "Ali Khan",
    "assigned_to_name": "Fatima Ahmed",
    "team_name": "Development Team",
    "created_at": "2025-06-01T10:00:00Z",
    "updated_at": "2025-06-01T10:00:00Z"
  }
]
```

---

### 3. Get Task by ID

```http
GET /tasks/:id
Authorization: Required
```

**Response: 200 OK**

```json
{
  "id": 1,
  "title": "Setup database",
  "description": "Configure PostgreSQL",
  "team_id": 1,
  "created_by": 1,
  "assigned_to": 2,
  "status": "pending",
  "priority": "high",
  "creator_name": "Ali Khan",
  "assigned_to_name": "Fatima Ahmed",
  "team_name": "Development Team",
  "created_at": "2025-06-01T10:00:00Z",
  "updated_at": "2025-06-01T10:00:00Z"
}
```

---

### 4. Update Task

```http
PUT /tasks/:id
Authorization: Required
Content-Type: application/json

{
  "title": "Updated title",
  "status": "in_progress",
  "priority": "medium",
  "assigned_to": 3
}
```

**Response: 200 OK**

```json
{
  "message": "Task successfully update ho gaya! ✏️",
  "task": {}
}
```

**Restrictions:**

- Only task creator or team owner can update

---

### 5. Delete Task

```http
DELETE /tasks/:id
Authorization: Required
```

**Response: 200 OK**

```json
{
  "message": "Task successfully delete ho gaya! 🗑️"
}
```

**Restrictions:**

- Only task creator or team owner can delete

---

### 6. Get Tasks by Team

```http
GET /tasks/team/:teamId
Authorization: Required
```

**Response: 200 OK**

```json
[
  {
    "id": 1,
    "title": "Setup database",
    "status": "pending",
    "priority": "high",
    "creator_name": "Ali Khan",
    "assigned_to_name": "Fatima Ahmed"
  }
]
```

---

## 🔄 Status Codes

| Code | Meaning                          |
| ---- | -------------------------------- |
| 200  | OK - Request successful          |
| 201  | Created - Resource created       |
| 400  | Bad Request - Invalid input      |
| 401  | Unauthorized - Not authenticated |
| 403  | Forbidden - Not authorized       |
| 404  | Not Found - Resource not found   |
| 500  | Server Error                     |

---

## 📝 Request Examples

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/create-account \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ali Khan",
    "username": "alikhan",
    "email": "ali@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "ali@example.com",
    "password": "password123"
  }'

# Create Team (with session cookie)
curl -X POST http://localhost:5000/api/teams \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Development Team",
    "description": "Core dev team"
  }'
```

### Using Axios (JavaScript)

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

// Register
const register = async () => {
  const response = await api.post("/auth/create-account", {
    name: "Ali Khan",
    username: "alikhan",
    email: "ali@example.com",
    password: "password123",
  });
  return response.data;
};

// Create Team
const createTeam = async () => {
  const response = await api.post("/teams", {
    name: "Development Team",
    description: "Core dev team",
  });
  return response.data;
};
```

---

## 🔒 Security Notes

- All passwords are hashed with bcrypt
- Session data stored securely in PostgreSQL
- HTTP-only cookies prevent XSS attacks
- CORS configured for frontend origin
- All inputs validated with Joi schemas
- SQL injection prevention via parameterized queries
- Authorization checks on all protected routes

---

## 📞 Support

For API issues or questions, open an issue on GitHub.
