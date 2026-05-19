# 🎓 CampusFund – Student Crowdfunding Platform

A full-stack MERN crowdfunding platform for student-led campaigns with role-based access control.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite, React Router v7 |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas (single cluster) |
| Auth | JWT (access + refresh tokens) |
| Charts | Chart.js + react-chartjs-2 |
| Styling | Vanilla CSS – Dark Glassmorphism |

## 📁 Project Structure

```
crowdfunding mern/
├── backend/          # Express API (port 5000)
├── frontend/         # React + Vite (port 5173)
└── package.json      # Root scripts
```

## ⚙️ Setup

### 1. Configure MongoDB Atlas

Edit `backend/.env` and set your Atlas connection string:

```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/campusfund?retryWrites=true&w=majority
```

### 2. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Seed the Database

```bash
cd backend && npm run seed
```

This creates 3 users + 6 sample campaigns:

| Role | Email | Password |
|---|---|---|
| Admin | admin@campusfund.edu | Admin@123456 |
| Student | student@campusfund.edu | Student@123 |
| Contributor | donor@campusfund.edu | Donor@123 |

### 4. Start Backend

```bash
cd backend && npm run dev
# Runs on http://localhost:5000
```

### 5. Start Frontend

```bash
cd frontend && npm run dev
# Runs on http://localhost:5173
```

## 🔐 User Roles

| Role | Permissions |
|---|---|
| **Student** | Create campaigns, post updates, request withdrawals |
| **Contributor** | Browse/donate to campaigns, view history |
| **Admin** | Approve/reject campaigns, manage users, view analytics |

## 📡 API Endpoints

| Group | Base Path |
|---|---|
| Auth | `POST /api/auth/register`, `/login`, `/logout`, `/refresh` |
| Campaigns | `GET/POST /api/campaigns`, `PUT /:id/submit` |
| Donations | `POST /api/donations`, `GET /api/donations` |
| Admin | `GET /api/admin/analytics`, `PUT /api/admin/campaigns/:id/approve` |
| Notifications | `GET /api/notifications`, `PUT /:id/read` |

## ✨ Features

- ✅ JWT auth with auto-refresh
- ✅ Role-based routing & API protection  
- ✅ Campaign lifecycle (Draft → Pending → Active → Completed)
- ✅ Real-time funding progress bars
- ✅ Donation flow with mock payment & receipts
- ✅ Admin approval/rejection with notifications
- ✅ Analytics dashboard with Chart.js
- ✅ Audit logs for all actions
- ✅ Comment threads on campaigns
- ✅ Campaign updates/posts
- ✅ Withdrawal request management
- ✅ Dark glassmorphism UI
