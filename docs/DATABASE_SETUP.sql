-- ===================================
-- TEAM TASK MANAGER DATABASE SETUP
-- ===================================
-- This file contains all SQL queries needed to set up the PostgreSQL database
-- Run these queries in your PostgreSQL database to initialize the schema

-- ===================================
-- 1. USERS TABLE
-- ===================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===================================
-- 2. TEAMS TABLE
-- ===================================
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ===================================
-- 3. TEAM MEMBERS TABLE
-- ===================================
CREATE TABLE team_members (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role VARCHAR(50) DEFAULT 'member', -- 'owner', 'member'
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(team_id, user_id)
);

-- ===================================
-- 4. TASKS TABLE
-- ===================================
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  team_id INTEGER NOT NULL,
  created_by INTEGER NOT NULL,
  assigned_to INTEGER,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'in_progress', 'completed'
  priority VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high'
  due_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- ===================================
-- 5. TEAM INVITES TABLE
-- ===================================
CREATE TABLE team_invites (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL,
  email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE(team_id, email)
);

-- ===================================
-- 6. NOTIFICATIONS TABLE
-- ===================================
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  type VARCHAR(100), -- 'TEAM_INVITE', 'TASK_ASSIGNED', etc.
  data JSONB, -- Flexible JSON data for different notification types
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ===================================
-- 7. SESSION TABLE (For Express-Session)
-- ===================================
CREATE TABLE session (
  sid VARCHAR NOT NULL COLLATE "default" PRIMARY KEY,
  sess json NOT NULL,
  expire timestamp(6) NOT NULL
);

-- ===================================
-- 8. CREATE INDEXES FOR PERFORMANCE
-- ===================================
CREATE INDEX idx_teams_owner_id ON teams(owner_id);
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);
CREATE INDEX idx_tasks_team_id ON tasks(team_id);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_session_expire ON session(expire);

-- ===================================
-- SAMPLE DATA (Optional - for testing)
-- ===================================
-- Uncomment below to insert sample data

/*
-- Insert sample users
INSERT INTO users (name, username, email, password) VALUES
('Ali Khan', 'alikhan', 'ali@example.com', '$2b$10$xxxxxx'), -- password: 'password123'
('Fatima Ahmed', 'fatima', 'fatima@example.com', '$2b$10$xxxxxx'),
('Hassan Raza', 'hassan', 'hassan@example.com', '$2b$10$xxxxxx');

-- Insert sample teams
INSERT INTO teams (name, description, owner_id) VALUES
('Development Team', 'Core development team', 1),
('Marketing Team', 'Marketing and campaigns', 2);

-- Insert team members
INSERT INTO team_members (team_id, user_id, role) VALUES
(1, 1, 'owner'),
(1, 3, 'member'),
(2, 2, 'owner'),
(2, 3, 'member');

-- Insert sample tasks
INSERT INTO tasks (title, description, team_id, created_by, assigned_to, status, priority, due_date) VALUES
('Setup database', 'Configure PostgreSQL database', 1, 1, 3, 'in_progress', 'high', '2025-06-15'),
('Create API endpoints', 'Build RESTful API', 1, 1, 1, 'pending', 'high', '2025-06-20'),
('Email campaign', 'Send weekly newsletter', 2, 2, 2, 'pending', 'medium', '2025-06-10');
*/

-- ===================================
-- CLEANUP (If needed - CAREFUL!)
-- ===================================
-- Uncomment to drop all tables (WARNING: This will delete all data)
/*
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS team_invites CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;
DROP TABLE IF EXISTS teams CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS session CASCADE;
*/
