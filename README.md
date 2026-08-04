# 🍃 Evergreen Tea Extension Management System

A full-stack web application built for the Extension Department of **Evergreen Tea Company**. It enables Extension Officers to register tea smallholders & tea estate owners, track tea estate size (acreage), monitor monthly green leaf harvest production (kg/month), track supply start dates, and receive automated scheduled notifications for upcoming tea delivery start dates.

---

## 🚀 Tech Stack

- **Frontend**: React 18, React Router v6, Axios, Tailwind CSS, Lucide Icons, Vite
- **Backend**: Node.js, Express.js, JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Scheduled Jobs (`node-cron`)
- **Database**: MySQL (running via XAMPP MySQL server / default port `3306`)

---

## 🍃 Domain Features & Customer (Farmer) Fields

1. **Farmer / Tea Estate Name** (`name`)
2. **Contact Phone Number** (`phone_number`)
3. **Estate Location Address** (`address`)
4. **Tea Estate Land Size** (`estate_size` - e.g. `2.5 Acres`, `1 Hectare`)
5. **Monthly Green Leaf Plucking Harvest** (`monthly_harvest_kg` - e.g. `650.00 kg/month`)
6. **Tea Supply Delivery Start Date** (`supply_start_date`)

---

## 📁 Project Directory Structure

```
evergreen-extension-system/
├── server/
│   ├── config/
│   │   └── db.js                 # MySQL pool & tea extension tables auto-initialization
│   ├── database/
│   │   ├── schema.sql            # SQL table definitions for Tea Extension
│   │   └── seed.js               # CLI DB seeder (seeds default officer & sample tea farmers)
│   ├── middleware/
│   │   └── auth.js               # JWT bearer token verification middleware
│   ├── routes/
│   │   ├── auth.js               # POST /login, POST /logout, GET /me
│   │   ├── customers.js          # GET /customers, POST /customers, GET /:id, PUT /:id, DELETE /:id
│   │   └── notifications.js      # GET /notifications, PUT /:id/read, PUT /read-all
│   ├── services/
│   │   └── notificationScheduler.js # node-cron daily tea harvest alert generator
│   ├── .env                      # DB credentials & JWT secret
│   ├── server.js                 # Express API server entry point (Port 5000)
│   └── package.json
│
└── client/
    ├── src/
    │   ├── api/axios.js          # Axios client with JWT request interceptor
    │   ├── context/AuthContext.jsx # Global JWT session provider
    │   ├── components/           # Navbar, Sidebar, NotificationBell
    │   ├── pages/                # LoginPage, DashboardPage, CustomersPage, AddCustomerPage, CustomerDetailPage, NotificationsPage
    │   ├── App.jsx               # Router & Protected Route Guards
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🛠️ Instructions to Set Up & Run Locally

### Step 1: Start XAMPP MySQL Server
1. Open **XAMPP Control Panel**.
2. Click **Start** next to **MySQL** (Default Port: `3306`, User: `root`, Password: ``).

### Step 2: Install Dependencies & Seed Database

#### 1. Setup Backend:
Open terminal in `server/`:
```bash
cd server
npm install
npm run seed
```
> **Note**: `npm run seed` will automatically create/update the `evergreen_db` database, set up tables, and seed sample tea farmers.

#### 2. Setup Frontend:
Open terminal in `client/`:
```bash
cd client
npm install
```

---

## 🏃 Running the Application

1. **Start Backend Express API Server**:
   In `server/`:
   ```bash
   npm run dev
   ```
   *Runs at:* `http://localhost:5000`

2. **Start Frontend React App**:
   In `client/`:
   ```bash
   npm run dev
   ```
   *Runs at:* `http://localhost:3000`

3. **Log In to the App**:
   Open browser at `http://localhost:3000` and sign in with officer credentials:
   - **Email**: `officer@evergreen.com`
   - **Password**: `password123`
