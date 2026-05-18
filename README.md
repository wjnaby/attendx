# AttendX — Universal Attendance Management System

> A full-stack attendance platform for schools, universities, companies, events, and teams.  
> Built with Node.js · React.js · React Native · MySQL · Socket.IO

---

## 📁 Project Structure

```
attendx/
├── backend/                  # Node.js + Express REST API
│   ├── config/
│   │   ├── database.js       # Sequelize + MySQL config
│   │   └── schema.sql        # Raw SQL schema (reference)
│   ├── controllers/          # Business logic
│   │   ├── auth.controller.js
│   │   ├── organization.controller.js
│   │   ├── attendance.controller.js
│   │   ├── qr.controller.js
│   │   ├── dashboard.controller.js
│   │   └── report.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT + RBAC
│   │   ├── error.middleware.js
│   │   └── validate.middleware.js
│   ├── models/               # Sequelize ORM models
│   │   ├── User.js
│   │   ├── Organization.js
│   │   ├── Department.js
│   │   ├── Attendance.js
│   │   ├── QRSession.js
│   │   ├── OrganizationMember.js
│   │   ├── Notification.js
│   │   └── index.js          # Associations
│   ├── routes/               # Express route definitions
│   ├── seeders/
│   │   └── index.js          # Sample data
│   ├── utils/
│   │   ├── email.js          # Nodemailer
│   │   ├── geo.js            # Haversine GPS
│   │   ├── helpers.js
│   │   └── socket.js         # Socket.IO
│   ├── .env.example
│   ├── package.json
│   └── server.js             # Entry point
│
├── frontend/                 # React.js web app
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── AppLayout.jsx   # Sidebar + header
│   │   │       └── UI.jsx          # Shared components
│   │   ├── context/
│   │   │   ├── AuthStore.js        # Zustand auth state
│   │   │   └── OrgStore.js         # Zustand org state
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── RegisterPage.jsx
│   │   │   │   └── ForgotPasswordPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── AttendancePage.jsx
│   │   │   ├── QRPage.jsx
│   │   │   ├── OrganizationsPage.jsx
│   │   │   ├── MembersPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── AdminPage.jsx
│   │   ├── services/
│   │   │   └── api.js              # Axios + all endpoints
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
│
└── mobile/                   # React Native (Expo) app
    ├── src/
    │   ├── context/
    │   │   └── AuthStore.js
    │   ├── navigation/
    │   │   └── index.js            # Stack + Tab navigators
    │   ├── screens/
    │   │   ├── auth/
    │   │   │   ├── LoginScreen.js
    │   │   │   └── RegisterScreen.js
    │   │   ├── dashboard/
    │   │   │   └── HomeScreen.js
    │   │   ├── attendance/
    │   │   │   ├── AttendanceScreen.js
    │   │   │   └── QRScanScreen.js
    │   │   ├── organization/
    │   │   │   └── OrganizationsScreen.js
    │   │   └── profile/
    │   │       └── ProfileScreen.js
    │   ├── services/
    │   │   └── api.js
    │   └── utils/
    │       └── theme.js
    ├── App.js
    └── package.json
```

---

## ✅ STEP 1 — Prerequisites (Install These First)

Before anything else, install:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| MySQL | v8+ | https://dev.mysql.com/downloads/ |
| Git | latest | https://git-scm.com |
| npm | v9+ | (bundled with Node.js) |

**Verify installations:**
```bash
node --version    # v18.x.x
npm --version     # 9.x.x
mysql --version   # 8.x.x
```

---

## ✅ STEP 2 — Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create the database
CREATE DATABASE attendx_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

---

## ✅ STEP 3 — Backend Setup

```bash
# Navigate to backend
cd attendx/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your values:
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# DB_NAME=attendx_db
# JWT_SECRET=any_long_random_string_here
# (Leave EMAIL_ fields empty for now - emails will be skipped)

# Run the database seeder (creates tables + sample data)
node seeders/index.js

# Start the development server
npm run dev
```

Backend runs at: **http://localhost:5000**  
Health check: **http://localhost:5000/health**

---

## ✅ STEP 4 — Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend
cd attendx/frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start the development server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## ✅ STEP 5 — Mobile App Setup (Optional)

```bash
# Install Expo CLI globally
npm install -g expo-cli

# Navigate to mobile
cd attendx/mobile

# Install dependencies
npm install

# Update API URL in src/services/api.js
# Replace 'http://localhost:5000' with your machine's local IP
# e.g. 'http://192.168.1.10:5000'

# Start Expo
npx expo start
```

Scan the QR code with **Expo Go** app on your phone.

---

## 🔐 Test Accounts (After Seeding)

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@attendx.com | password123 |
| Org Admin | sarah@techcorp.com | password123 |
| User | alice@techcorp.com | password123 |

**Join Code:** `TECH01`

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/refresh | Refresh JWT token |
| POST | /api/auth/forgot-password | Request password reset |
| POST | /api/auth/reset-password | Reset password |
| GET  | /api/auth/me | Get current user |

### Organizations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/organizations | Create organization |
| GET  | /api/organizations | List my organizations |
| GET  | /api/organizations/:id | Get organization |
| PUT  | /api/organizations/:id | Update organization |
| POST | /api/organizations/join | Join via code |
| GET  | /api/organizations/:id/members | Get members |
| DELETE | /api/organizations/:id/members/:userId | Remove member |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/attendance/check-in | Check in |
| POST | /api/attendance/check-out | Check out |
| GET  | /api/attendance | List records (filterable) |
| POST | /api/attendance/manual | Mark manually (admin) |
| GET  | /api/attendance/today/:orgId | Today's attendance |

### QR Codes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/qr/generate | Generate QR session |
| POST | /api/qr/scan | Scan & record attendance |
| GET  | /api/qr/sessions/:orgId | List sessions |
| DELETE | /api/qr/sessions/:id | Deactivate session |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard/overview/:orgId | Org attendance stats |
| GET | /api/dashboard/personal | My personal stats |
| GET | /api/dashboard/top-attendance/:orgId | Top attendees |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/export/pdf | Export PDF |
| GET | /api/reports/export/excel | Export Excel |
| GET | /api/reports/summary/:orgId | Monthly summary |

### Departments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/departments | Create department |
| GET  | /api/departments/org/:orgId | List departments |
| PUT  | /api/departments/:id | Update department |
| DELETE | /api/departments/:id | Delete department |
| POST | /api/departments/:id/assign | Assign member |

---

## 🔌 Real-time Events (Socket.IO)

Connect with your JWT token, then join an org room:

```js
socket.emit('join:org', orgId);

// Receive events:
socket.on('attendance:checkin', (data) => { /* { user_id, user_name, time } */ });
socket.on('attendance:checkout', (data) => { /* { user_id, time } */ });
socket.on('attendance:qr_scan', (data) => { /* { user_id, user_name, time } */ });
socket.on('qr:generated', (data) => { /* { session_id, expires_at } */ });
```

---

## 🚀 Deployment Guide

### Backend (Railway / Render / EC2)
```bash
# Set environment variables in your hosting dashboard
# Set NODE_ENV=production
# Use a managed MySQL database (PlanetScale, Railway MySQL, RDS)

npm run start
```

### Frontend (Vercel / Netlify)
```bash
# Build command
npm run build

# Set env var: REACT_APP_API_URL=https://your-api.railway.app/api
```

### Mobile (EAS Build)
```bash
npm install -g eas-cli
eas login
eas build --platform android
eas build --platform ios
```

---

## 🏗 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Backend API | Node.js, Express.js |
| Database | MySQL 8 + Sequelize ORM |
| Authentication | JWT (access + refresh tokens) |
| Real-time | Socket.IO |
| Web Frontend | React.js, Tailwind CSS, Zustand |
| Mobile App | React Native (Expo) |
| QR Codes | qrcode (generation), expo-barcode-scanner (mobile) |
| GPS | Haversine formula, expo-location |
| Email | Nodemailer |
| PDF Export | PDFKit |
| Excel Export | SheetJS (xlsx) |
| Rate Limiting | express-rate-limit |
| Security | Helmet, bcryptjs, CORS |

---

## 🔒 Security Features

- JWT access tokens (7d) + refresh tokens (30d)
- Password hashing with bcrypt (12 rounds)
- Rate limiting on all routes (10 req/15min on auth)
- Helmet.js security headers
- CORS origin whitelist
- Soft deletes (paranoid mode)
- Role-based access control (super_admin → org_admin → user)
- Input validation with express-validator
- SQL injection protection via Sequelize ORM

---

## 📱 Features Summary

✅ JWT Authentication + Refresh tokens  
✅ Role-based access (Super Admin / Org Admin / User)  
✅ Multi-organization support  
✅ QR Code attendance (generate + scan)  
✅ Manual attendance marking  
✅ GPS / Geofencing verification  
✅ Check-in / Check-out with timestamps  
✅ Real-time updates via Socket.IO  
✅ Department management  
✅ Member management  
✅ Dashboard with charts (Bar, Doughnut)  
✅ Personal attendance stats  
✅ PDF export  
✅ Excel export  
✅ Monthly summary reports  
✅ Email notifications (Nodemailer)  
✅ Push notification support (FCM token storage)  
✅ Dark / Light mode (web)  
✅ Mobile QR scanner (expo-barcode-scanner)  
✅ Responsive design (Tailwind CSS)  
✅ Database seeder with sample data  

---

*Built with ❤️ — AttendX v1.0.0*
