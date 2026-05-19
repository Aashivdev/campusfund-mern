# 🎓 CampusFund – Local Setup & Run Guide

Welcome to the **CampusFund** Setup Guide! This document provides detailed, step-by-step instructions to get the CampusFund MERN stack application running on your local machine after cloning it from GitHub.

---

## 📋 Prerequisites

Before you start, make sure you have the following installed on your system:

1. **Node.js**: Version **20.x or higher** is recommended. [Download Node.js](https://nodejs.org/).
2. **npm**: (Normally bundled with Node.js) to manage dependencies.
3. **MongoDB**: You will need a database connection string. You can use:
   - **MongoDB Atlas** (Free cloud database cluster - *Recommended*).
   - **MongoDB Community Server** (Local installation running on `mongodb://localhost:27017`).
4. **Git**: To clone and manage your repository.

---

## 📁 Project Architecture

The application is structured as a monorepo-style setup:
```text
campusfund/
├── backend/          # Express API server (Runs on Port 5000)
│   ├── src/          # Source files (Controllers, Routes, Models, Config)
│   ├── .env.example  # Configuration template
│   └── package.json  # Backend dependencies
├── frontend/         # React + Vite client (Runs on Port 5173)
│   ├── src/          # Source code, Pages, and Components
│   ├── .env.example  # Frontend API configurations
│   └── package.json  # Frontend dependencies
├── package.json      # Root level scripts for orchestration
└── README.md         # General project overview
```

---

## 🚀 Step-by-Step Setup

### Step 1: Clone the Repository
Open your terminal (PowerShell, Command Prompt, or Bash) and run:
```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd campusfund
```

---

### Step 2: Configure Environment Variables
You must set up environment configuration files for both the **backend** and **frontend** before starting the servers.

#### 1. Backend Configuration
Navigate to the `backend` folder, copy the example environment file, and open it in your editor:
```bash
cd backend
copy .env.example .env
# Or on Linux/macOS:
# cp .env.example .env
```

Open `backend/.env` and update the values:
- **`MONGODB_URI`**: Set your MongoDB connection string.
  - *Atlas Example*: `mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/campusfund?retryWrites=true&w=majority`
  - *Local Example*: `mongodb://127.0.0.1:27017/campusfund` (Note: Using `127.0.0.1` is preferred over `localhost` on modern Node versions to avoid IPv6 resolution delays).
- **`JWT_SECRET`** & **`JWT_REFRESH_SECRET`**: Set these to long, secure random strings (used to encrypt login tokens).
- **`ADMIN_EMAIL`** & **`ADMIN_PASSWORD`**: The seed email and password for the default admin user.
- **`PORT`**: Set to `5000` (default).
- **`FRONTEND_URL`**: Set to `http://localhost:5173` (to allow React to connect).

#### 2. Frontend Configuration
Navigate to the `frontend` folder, copy the environment file, and open it:
```bash
cd ../frontend
copy .env.example .env
# Or on Linux/macOS:
# cp .env.example .env
```

Open `frontend/.env` and ensure the API URL points to the backend server:
```env
VITE_API_URL=http://localhost:5000/api
```

---

### Step 3: Install Dependencies
Thanks to orchestrated root scripts, you don't need to manually run `npm install` in both folders. Go back to the **root directory** and run:
```bash
cd ..
npm run install:all
```
This script will concurrently install all the packages required by the **backend** and the **frontend**.

---

### Step 4: Seed the Database
To populate your database with ready-to-use user accounts and 6 sample student campaigns:
```bash
npm run seed
```

This script connects to your MongoDB cluster and sets up these mock accounts for testing:

| Role | Email | Password | Access & Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@campusfund.edu` | `Admin@123456` | Approve campaigns, view transaction logs, manage users, see site analytics |
| **Student** | `student@campusfund.edu` | `Student@123` | Create campaigns, add updates, request cash withdrawals |
| **Contributor** (Donor) | `donor@campusfund.edu` | `Donor@123` | Browse active campaigns, donate money, view personal donation history |

---

### Step 5: Start the Application

To run the application in development mode, you need both the **backend Express server** and the **frontend Vite server** to be running concurrently.

#### Option A: Running in Two Terminal Tabs (Recommended)
Open two separate terminal windows or tabs at the **root directory**:

* **Terminal 1** (Starts Backend API on [http://localhost:5000](http://localhost:5000)):
  ```bash
  npm run backend
  ```
* **Terminal 2** (Starts React Client on [http://localhost:5173](http://localhost:5173)):
  ```bash
  npm run frontend
  ```

Once both servers are running, open your web browser and navigate to:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 🛠️ Common Troubleshooting

### 1. MongoDB Connection Timeout
* **Symptom**: Server crashes on startup with `MongoDB Connection Error`.
* **Fix**:
  - If using **MongoDB Atlas**, verify that you have added your current IP address to the Atlas Network Access whitelist IP (Security > Network Access > Add IP Address).
  - Check that your database username and password do not contain special characters like `@` or `:` without URL-encoding them (e.g., `@` becomes `%40`).

### 2. Node.js version errors
* **Symptom**: `TypeError` or packages failing to build.
* **Fix**: Ensure your Node.js version is **v20.x** or above. You can check your version using `node -v`.

### 3. Port 5000 is already in use (macOS Airplay issue)
* **Symptom**: The backend server fails to start because port `5000` is occupied.
* **Fix**:
  - On macOS, Port `5000` is often used by **AirPlay Receiver**. You can disable it under *System Settings > General > AirPlay & Handoff* (untick AirPlay Receiver).
  - Alternatively, change the `PORT` variable in `backend/.env` to `5001` and update the `VITE_API_URL` in `frontend/.env` to `http://localhost:5001/api`.

---

🎉 **You're all set! Enjoy exploring and developing CampusFund.** If you encounter any other bugs, feel free to raise an issue in the repository!
