# VELORA — Modern Full-Stack E-Commerce Platform

VELORA is a modern, full-stack commercial e-commerce web application built with **React**, **Tailwind CSS**, **FastAPI**, and **MySQL**. Designed with a clean architectural fashion aesthetic, VELORA provides end-to-end storefront browsing, cart persistence, secure authentication, checkout, order tracking, and a full administrator operations console.

---

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES2023), React 19, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Python 3.12+, FastAPI, SQLAlchemy 2.0, Pydantic v2, PyMySQL, JWT (`python-jose`), `bcrypt`
- **Database:** MySQL 8.0+

---

## Project Structure

```text
E-Commerce/
├── frontend/
│   ├── public/images/          # Studio product & editorial campaign photography
│   └── src/
│       ├── assets/             # Custom brand typography & CSS utilities
│       ├── components/         # Navbar, Footer, ProductCard, CartDrawer, ProtectedRoute
│       ├── context/            # AuthContext, CartContext, ToastContext
│       ├── pages/              # Home, Products, ProductDetail, Cart, Auth, Profile, Checkout, Orders, Admin
│       ├── services/           # Centralized REST API client
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   ├── app/
│   │   ├── database/           # Configuration & SQLAlchemy session management
│   │   ├── models/             # ORM models (11 MySQL tables)
│   │   ├── routes/             # Auth, Products, Categories, Cart, Orders, Admin, Newsletter
│   │   ├── schemas/            # Pydantic validation & response schemas
│   │   ├── services/           # Security (JWT/bcrypt), order placement, serializers
│   │   └── main.py             # FastAPI entry point & CORS
│   ├── tests/                  # Automated pytest API test suite
│   ├── requirements.txt
│   └── seed.py                 # Idempotent database seeder
├── database/
│   └── schema.sql              # Complete MySQL 8.0 DDL with keys, indexes & constraints
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Tables (`database/schema.sql`)

- `users` & `admins` — Separate customer and administrator authentication tables with `bcrypt` password hashes.
- `categories` & `products` — Product catalog with SKUs, JSON size/color variants, pricing, discounts, stock quantities, and ratings.
- `addresses` — Customer saved shipping addresses.
- `cart` & `cart_items` — Persistent shopping bags linked to customer accounts with variant uniqueness constraints.
- `orders`, `order_items`, & `payments` — Transactional order records, immutable shipping/price snapshots, and payment transaction references (never stores raw card numbers or CVVs).
- `newsletter_subscribers` — Persisted client newsletter signups.

---

## Demo Credentials

After running `backend/seed.py`:

- **Customer Account:** `claire@velora.com` / `Velora@123`
- **Admin Account:** `admin@velora.com` / `Admin@123`

---

## Setup & Execution Instructions (Windows PowerShell)

### 1. Environment Configuration

Copy `.env.example` to `.env` in the project root and update `MYSQL_PASSWORD` to match your MySQL root password:

```powershell
Copy-Item .env.example .env
```

### 2. Initialize MySQL Database

Ensure MySQL Server 8.0 is running, then load the schema:

```powershell
mysql -u root -p < database\schema.sql
```

### 3. Setup & Start the Backend (FastAPI)

Open a PowerShell window in the project root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API docs (Swagger UI): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/health`

### 4. Setup & Start the Frontend (React + Vite)

Open a **second** PowerShell window in the project root:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

*(Note: Use `npm.cmd` if PowerShell script execution policy blocks `npm.ps1`.)*

Open your browser at: `http://localhost:5173`

---

## Running Backend Automated Tests

```powershell
cd backend
.\.venv\Scripts\pytest.exe tests\test_api.py -v
```

---

## Production Deployment Guide

### 1. Frontend on Netlify (`netlify.toml` + `frontend/public/_redirects`)

- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `dist` (inside `frontend/dist`)
- **SPA Routing:** Configured in both `netlify.toml` (`[[redirects]]`) and `frontend/public/_redirects` (`/* /index.html 200`).
- **Environment variable in Netlify:**
  - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api`

### 2. Backend on Render (`render.yaml`)

- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/api/health`
- **Required Environment Variables on Render:**
  - `MYSQL_HOST`, `MYSQL_PORT` (`3306`), `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` (`velora_db`), `MYSQL_SSL` (`true` for cloud MySQL)
  - `JWT_SECRET_KEY` (strong random secret)
  - `BACKEND_CORS_ORIGINS` = `https://velora-e-commerce-123.netlify.app`

