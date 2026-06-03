# Deployment Guide

Complete guide for deploying Team Task Manager to production

## Table of Contents

1. [Google Cloud Platform](#google-cloud-platform)
2. [Environment Variables](#environment-variables)
3. [Pre-deployment Checklist](#pre-deployment-checklist)
4. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Google Cloud Platform

### Option 1: Cloud Run + Cloud SQL

Cloud Run is ideal for containerized applications. Cloud SQL provides managed PostgreSQL.

#### Prerequisites

- Google Cloud Project created
- `gcloud` CLI installed
- Docker installed locally

#### Steps

##### 1. Create Cloud SQL Database

```bash
# Create PostgreSQL instance
gcloud sql instances create team-task-manager \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1

# Create database
gcloud sql databases create team_task_manager \
  --instance=team-task-manager

# Create user
gcloud sql users create dbuser --instance=team-task-manager --password

# Get connection name (format: project:region:instance)
gcloud sql instances describe team-task-manager --format='value(connectionName)'
```

##### 2. Setup Database Schema

```bash
# Get Cloud SQL Proxy connection string
CLOUD_SQL_CONNECTION_NAME=$(gcloud sql instances describe team-task-manager --format='value(connectionName)')

# Connect and run setup
gcloud sql connect team-task-manager --user=postgres < docs/DATABASE_SETUP.sql
```

##### 3. Create Docker Image

**Create server/Dockerfile:**

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install --production

# Copy application
COPY . .

EXPOSE 5000

CMD ["node", "index.js"]
```

**Create .dockerignore:**

```
node_modules
npm-debug.log
.git
.gitignore
.env
```

##### 4. Build and Push to Container Registry

```bash
# Set project ID
export PROJECT_ID=$(gcloud config get-value project)

# Build image
docker build -t gcr.io/$PROJECT_ID/task-manager-backend server/

# Push to Google Container Registry
docker push gcr.io/$PROJECT_ID/task-manager-backend
```

##### 5. Deploy to Cloud Run

```bash
gcloud run deploy task-manager-backend \
  --image gcr.io/$PROJECT_ID/task-manager-backend \
  --platform managed \
  --region us-central1 \
  --memory 512Mi \
  --cpu 1 \
  --allow-unauthenticated \
  --set-env-vars "DATABASE_URL=postgresql://dbuser:PASSWORD@/team_task_manager?host=/cloudsql/$CLOUD_SQL_CONNECTION_NAME,SESSION_SECRET=your-secret-key,FRONTEND_URL=https://your-frontend-url.com" \
  --add-cloudsql-instances $CLOUD_SQL_CONNECTION_NAME
```

##### 6. Deploy Frontend to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize project
firebase init hosting

# Build frontend
cd frontend
npm run build

# Deploy
firebase deploy
```

---

### Option 2: App Engine + Cloud SQL

App Engine is Google's fully managed platform for deploying web applications.

#### Steps

##### 1. Create app.yaml

**server/app.yaml:**

```yaml
runtime: nodejs18

env: standard

entrypoint: node index.js

env_variables:
  NODE_ENV: "production"
  SESSION_SECRET: "your-secret-key"
  FRONTEND_URL: "https://your-frontend-url.com"

beta_settings:
  cloud_sql_instances: "PROJECT_ID:REGION:INSTANCE_NAME"

handlers:
  - url: /.*
    script: auto
    secure: always
    redirect_http_response_code: 301
```

##### 2. Deploy to App Engine

```bash
# Deploy backend
cd server
gcloud app deploy

# Deploy frontend
cd ../frontend
npm run build
# Use Firebase Hosting for frontend
firebase deploy
```

---

### Option 3: Compute Engine (VM Instance)

For more control, deploy on VM instances.

#### Prerequisites

- Create Compute Engine instance
- Install Node.js and PostgreSQL
- Setup domain and SSL

#### Steps

##### 1. SSH into Instance

```bash
gcloud compute ssh task-manager-instance \
  --zone=us-central1-a
```

##### 2. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

##### 3. Clone Repository

```bash
cd /var/www
sudo git clone https://github.com/yourusername/team-task-manager.git
cd team-task-manager
sudo chown -R $USER:$USER .
```

##### 4. Setup Application

```bash
# Backend
cd server
npm install --production

# Create .env
cp .env.example .env
# Edit .env with production values

# Frontend
cd ../frontend
npm install
npm run build
```

##### 5. Setup PostgreSQL

```bash
# Create database
sudo -u postgres createdb team_task_manager

# Run setup script
sudo -u postgres psql team_task_manager < docs/DATABASE_SETUP.sql
```

##### 6. Start Backend with PM2

```bash
cd server
pm2 start index.js --name "task-manager"
pm2 startup
pm2 save
```

##### 7. Setup Nginx Reverse Proxy

**Create /etc/nginx/sites-available/task-manager:**

```nginx
upstream backend {
    server localhost:5000;
}

server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/task-manager /etc/nginx/sites-enabled/

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

##### 8. Setup SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx

sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

---

## Environment Variables

### Production Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@cloud-sql-host/team_task_manager

# Server
PORT=5000
NODE_ENV=production
SESSION_SECRET=your-super-secret-production-key-change-this

# Frontend
FRONTEND_URL=https://your-frontend-domain.com

# Email
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# CORS
CORS_ORIGIN=https://your-frontend-domain.com
```

### How to Set Environment Variables

#### Google Cloud Run

```bash
gcloud run deploy ... \
  --set-env-vars "VAR1=value1,VAR2=value2"
```

#### App Engine

Set in `app.yaml`:

```yaml
env_variables:
  KEY: "value"
```

#### Compute Engine / VM

Create `.env` file in server directory

---

## Pre-deployment Checklist

- [ ] All environment variables set
- [ ] Database migrated and verified
- [ ] `.env` file NOT in git
- [ ] HTTPS/SSL configured
- [ ] CORS settings correct
- [ ] Database backups configured
- [ ] Error logging setup
- [ ] Performance monitoring enabled
- [ ] Security headers configured
- [ ] Rate limiting configured
- [ ] Password hashing verified (bcrypt)
- [ ] Session security verified
- [ ] Frontend and backend URLs match

---

## Monitoring & Maintenance

### Cloud Monitoring

```bash
# View logs
gcloud logging read --limit 50

# Setup alerts
gcloud alpha monitoring policies create \
  --notification-channels=CHANNEL_ID \
  --display-name="Error Rate Alert"
```

### Database Backups

#### Automated Backups (Cloud SQL)

Automatically configured. View in Cloud Console.

#### Manual Backup

```bash
# Backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

### Performance Optimization

1. **Database Indexes** - Already created in setup script
2. **Caching** - Consider Redis for session store
3. **CDN** - Use Cloud CDN for static assets
4. **Load Balancing** - Google Cloud Load Balancer

### Security Updates

```bash
# Update dependencies regularly
npm outdated
npm update

# Security audit
npm audit
npm audit fix
```

### Scaling

#### Auto-scaling (Cloud Run)

```bash
gcloud run services update task-manager-backend \
  --min-instances=1 \
  --max-instances=10
```

#### Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 100 https://your-app.com/api/health
```

---

## Rollback Procedure

### If deployment fails:

```bash
# Cloud Run
gcloud run revisions list --service=task-manager-backend
gcloud run services update-traffic task-manager-backend \
  --to-revisions PREVIOUS_REVISION_ID=100

# App Engine
gcloud app versions list
gcloud app services set-traffic default --splits VERSION_ID=100
```

---

## Cost Optimization

- Use `db-f1-micro` for Cloud SQL (smallest tier)
- Use Cloud Run's automatic scaling
- Setup budget alerts
- Use Cloud Storage for logs instead of storing locally

---

## Support & Resources

- [Google Cloud Documentation](https://cloud.google.com/docs)
- [Cloud Run Quickstart](https://cloud.google.com/run/docs/quickstarts)
- [Cloud SQL Setup](https://cloud.google.com/sql/docs/postgres)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)

---

**Deployment successful! 🚀**

Monitor your application and keep it secure!
