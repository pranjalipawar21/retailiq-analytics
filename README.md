# RetailIQ Analytics 📊

> A full-stack Business Intelligence platform with executive dashboards, KPI monitoring, SQL-powered analytics, data cleaning, Power Query-style transformations, and AI-generated insights.

Built with **React.js · Node.js · Express.js · MySQL · Chart.js · Tailwind CSS**

---

## ✨ Features

| Module | Description |
|---|---|
| Executive Dashboard | KPI cards, revenue trend, category breakdown, top products, region map |
| Sales Analytics | Weekly trends, monthly breakdown, Day×Hour heatmap |
| Product Analytics | Searchable/filterable table with margin, growth, ranking |
| Customer Analytics | Segments (Champions/Loyal/At-Risk/Dormant/New), CLV, retention |
| Data Cleaning | Missing value detection, duplicate removal, quality scoring |
| Power Query | Column manager, applied steps log, sort/filter/rename transforms |
| SQL Engine | Syntax-highlighted queries, GROUP BY, HAVING, RANK() OVER |
| AI Insights | Claude-powered natural language analysis of your business data |
| Report Generator | CSV export, PDF summary downloads |
| Auth | JWT-based login/register with role-based access |

---

## 📁 Folder Structure

```
retailiq/
├── backend/                    ← Node.js + Express API
│   ├── config/
│   │   └── db.js               ← MySQL connection pool
│   ├── controllers/            ← (optional — logic lives in routes for simplicity)
│   ├── middleware/
│   │   └── auth.js             ← JWT verification middleware
│   ├── routes/
│   │   ├── auth.js             ← POST /api/auth/login|register
│   │   ├── dashboard.js        ← GET /api/dashboard/kpis|revenue-trend|...
│   │   ├── sales.js            ← GET /api/sales/monthly|by-category|heatmap
│   │   ├── products.js         ← GET /api/products (search, filter, paginate)
│   │   ├── customers.js        ← GET /api/customers/kpis|segments|...
│   │   ├── upload.js           ← POST /api/upload (CSV/Excel)
│   │   └── reports.js          ← GET /api/reports/export/csv|summary
│   ├── uploads/                ← Uploaded datasets (git-ignored)
│   ├── .env.example            ← Copy to .env and fill values
│   ├── package.json
│   └── server.js               ← Entry point
│
├── frontend/                   ← React.js app
│   └── src/
│       ├── components/         ← Dashboard, Sales, Products, Customers, etc.
│       ├── pages/              ← Login, Register pages
│       ├── hooks/              ← Custom React hooks (useFetch, useAuth)
│       ├── utils/
│       │   └── api.js          ← Axios instance + all API functions
│       └── assets/
│
├── database/
│   ├── schema.sql              ← All CREATE TABLE statements
│   └── seed.sql                ← Sample data (products, customers, orders)
│
├── docs/                       ← Screenshots and documentation
├── .gitignore
└── README.md
```

---

## 🚀 Local Setup

### Prerequisites

- Node.js 18+ — https://nodejs.org
- MySQL 8.0+ — https://dev.mysql.com/downloads/
- Git — https://git-scm.com

---

### Step 1 — Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/retailiq-analytics.git
cd retailiq-analytics
```

---

### Step 2 — Set up MySQL database

Open MySQL and run:

```bash
mysql -u root -p
```

Then inside MySQL shell:

```sql
CREATE DATABASE retailiq_db;
EXIT;
```

Now load the schema and seed data:

```bash
mysql -u root -p retailiq_db < database/schema.sql
mysql -u root -p retailiq_db < database/seed.sql
```

---

### Step 3 — Set up the backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your values:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=retailiq_db
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
```

Install dependencies and start:

```bash
npm install
npm run dev
```

You should see:
```
MySQL connected successfully
RetailIQ API running on http://localhost:5000
```

Test it:
```bash
curl http://localhost:5000/api/health
```

---

### Step 4 — Set up the frontend

Open a new terminal:

```bash
cd frontend
cp .env.example .env
```

The default `.env` already points to `http://localhost:5000/api` — no changes needed for local dev.

```bash
npm install
npm start
```

App opens at **http://localhost:3000**

---

### Step 5 — Log in

Use the seeded test accounts (password is `password` for both):

| Email | Role |
|---|---|
| admin@retailiq.com | Admin |
| analyst@retailiq.com | Analyst |

---

## 🐙 Putting It on GitHub

### First time — create the repo

1. Go to https://github.com/new
2. Repository name: `retailiq-analytics`
3. Set to **Public** (so recruiters can view it)
4. Do NOT add a README (you already have one)
5. Click **Create repository**

### Push your code

```bash
# From the project root (retailiq/)
git init
git add .
git commit -m "Initial commit: RetailIQ Analytics BI Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/retailiq-analytics.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### Verify

Visit `https://github.com/YOUR_USERNAME/retailiq-analytics` — you should see all your files.

---

## 🔄 Pushing updates later

Every time you make changes:

```bash
git add .
git commit -m "Add: customer segmentation chart"
git push
```

---

## 🌐 Deployment (Optional)

### Backend → Railway (free)

1. Go to https://railway.app → New Project → Deploy from GitHub repo
2. Select `retailiq-analytics` → set root directory to `backend`
3. Add environment variables (same as your `.env`) in the Railway dashboard
4. Railway auto-detects Node.js and runs `npm start`
5. Add a MySQL plugin in Railway → copy the connection URL into your env vars

### Frontend → Vercel (free)

1. Go to https://vercel.com → New Project → Import from GitHub
2. Select your repo → set root directory to `frontend`
3. Add env variable: `REACT_APP_API_URL=https://your-railway-backend-url.railway.app/api`
4. Deploy

---

## 📊 API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Login, returns JWT token |
| POST | /api/auth/register | Create new user |
| GET | /api/dashboard/kpis | Revenue, orders, margin KPIs |
| GET | /api/dashboard/revenue-trend | Monthly revenue data |
| GET | /api/dashboard/category-breakdown | Revenue by category |
| GET | /api/dashboard/top-products | Top N products by revenue |
| GET | /api/dashboard/region-breakdown | Revenue by region |
| GET | /api/sales/monthly | Monthly sales summary |
| GET | /api/sales/by-category | Sales breakdown by category |
| GET | /api/sales/heatmap | Day × Hour sales heatmap |
| GET | /api/products | Paginated product list (search, filter) |
| GET | /api/products/:id | Single product with trend |
| GET | /api/customers/kpis | Customer KPIs |
| GET | /api/customers/segments | RFM segment breakdown |
| GET | /api/customers/acquisition-trend | Monthly new customers |
| POST | /api/upload | Upload CSV/Excel dataset |
| GET | /api/reports/export/csv | Export data as CSV |
| GET | /api/reports/summary | Overall business summary |

All routes except `/api/auth/*` require `Authorization: Bearer <token>` header.

---

## 🛠 Tech Stack

**Frontend:** React 18, React Router, Chart.js, react-chartjs-2, Axios, Tailwind CSS

**Backend:** Node.js, Express.js, MySQL2, JWT (jsonwebtoken), bcryptjs, Multer, csv-parser

**Database:** MySQL 8 with indexes for analytics query performance

**AI:** Anthropic Claude API for natural language business insights

---

## 📄 Resume Bullets

> Copy these for your resume:

- Developed a full-stack Business Intelligence platform with interactive executive dashboards, KPI monitoring, and SQL-powered sales analytics using React.js, Node.js, Express.js, and MySQL.
- Implemented Power BI-inspired reporting workflows including CSV ingestion, data quality scoring, Power Query-style column transformations, and dynamic visualization dashboards for sales and customer trend analysis.
- Engineered RESTful API with 15+ analytics endpoints using advanced SQL (GROUP BY, HAVING, JOINS, RANK() OVER window functions), exportable CSV reports, and JWT-based role access control.
- Built customer segmentation module (Champions/Loyal/At-Risk/Dormant/New) with CLV tracking, churn analysis, and acquisition trend visualization using Chart.js.
