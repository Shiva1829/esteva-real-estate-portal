# Esteva — Online Real Estate Directory Portal

A full-stack MERN (MongoDB, Express, React, Node.js) real estate directory portal with role-based access for **Super Admin, Owner, Agent, Builder, and Customer**, built from the attached SRS.

---

## ✨ What's included

- **JWT authentication** with password login, OTP login, and forgot/reset password flows
- **Role-based access control**: Super Admin, Owner, Agent, Builder, Customer
- **Property listings** with a full approval workflow (pending → active/rejected), advanced search & filters (city, price, BHK, furnishing, amenities, posted-by, etc.), image uploads, and status management (sold/rented/expired)
- **Leads & enquiries** tracking with status pipeline (new → contacted → follow-up → converted → closed)
- **Wishlist / saved properties** for customers
- **Subscription/package management** (Free / Premium / Business) enforcing listing limits
- **Reviews & ratings** for agents, builders, and projects
- **Admin dashboard** with charts (listings over time, user growth, popular locations, most-viewed properties) and CSV report exports
- **CMS**: editable About/Contact/Privacy/Terms pages, Blog, and FAQ
- **Advertisement/banner management** with impression & click tracking
- **In-app notifications**
- Security: JWT auth, bcrypt hashing, Helmet, rate limiting, Mongo sanitization, input validation, centralized error handling
- Fully responsive, professionally designed UI (custom "Esteva" visual identity, not a generic template)

### What's intentionally mocked / needs your own API keys

These need paid third-party accounts, so the code has clean integration points but defaults to safe local behavior so you can test everything end-to-end without spending money:

| Feature | Current behavior (dev mode) | To go live |
|---|---|---|
| Email (password reset, notifications) | Logged to the **server console** | Add SMTP credentials to `server/.env` (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) |
| SMS/WhatsApp OTP | OTP is printed to the **server console** | Integrate Twilio/MSG91/Gupshup in `server/src/utils/otpService.js` and add `SMS_API_KEY` |
| Payment gateway (subscriptions) | Clicking "Choose Plan" activates the plan **immediately** for demo purposes | Integrate Razorpay/Stripe in `packageController.js` → `subscribeToPackage` before marking a subscription active |
| Image/file storage | Stored on **local disk** under `server/src/uploads` | Swap the `multer` disk storage in `server/src/middleware/upload.js` for a Cloudinary/S3 storage engine if you need cloud storage/CDN |

---

## 🗂 Project Structure

```
real-estate-portal/
├── server/                 # Node.js + Express + MongoDB API
│   ├── src/
│   │   ├── config/         # DB connection, constants
│   │   ├── models/         # Mongoose schemas
│   │   ├── controllers/    # Route handlers / business logic
│   │   ├── routes/         # Express routers
│   │   ├── middleware/     # Auth, roles, upload, error handling, rate limiting
│   │   ├── utils/          # JWT, email, OTP, API features (filter/sort/paginate), seed script
│   │   └── server.js       # App entry point
│   ├── .env.example
│   └── package.json
│
└── client/                 # React (Vite) + Tailwind CSS frontend
    ├── src/
    │   ├── api/             # Axios instance + endpoint definitions
    │   ├── context/         # AuthContext
    │   ├── components/      # Reusable UI, layout, property, dashboard components
    │   ├── pages/            # Public pages, auth pages, role-based dashboard pages
    │   └── routes/           # ProtectedRoute
    ├── .env.example
    └── package.json
```

---

## ✅ Prerequisites

- **Node.js** v18 or later ([nodejs.org](https://nodejs.org))
- **MongoDB** running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- **npm** (comes with Node.js)

---

## 🚀 Installation & Setup

### 1. Extract the project and install dependencies

```bash
cd real-estate-portal

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure environment variables

**Backend** — copy the example file and edit as needed:

```bash
cd server
cp .env.example .env
```

Open `server/.env` and set at minimum:
```
MONGO_URI=mongodb://127.0.0.1:27017/real_estate_portal
JWT_SECRET=replace_with_a_long_random_string
```
(If you're using MongoDB Atlas, paste your Atlas connection string into `MONGO_URI` instead.)

**Frontend** — copy the example file:

```bash
cd ../client
cp .env.example .env
```
The default `VITE_API_URL=http://localhost:5000/api` works out of the box with the backend running locally.

### 3. Seed the database (recommended)

This creates a Super Admin account, a demo Owner account, subscription packages, and a few sample properties so you have something to explore immediately:

```bash
cd ../server
npm run seed
```

You'll see output confirming the created accounts:
- **Super Admin:** `admin@realestateportal.com` / `Admin@123`
- **Demo Owner:** `owner@demo.com` / `Owner@123`

### 4. Run the project

Open **two terminal windows**:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```
The API will start on `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```
The app will start on `http://localhost:5173`. Open this in your browser.

### 5. Build for production

```bash
# Backend (runs as-is with Node)
cd server
npm start

# Frontend (produces a static build in client/dist)
cd ../client
npm run build
npm run preview   # optional local preview of the production build
```
Deploy `client/dist` to any static host (Vercel, Netlify, Nginx, etc.) and the `server/` folder to any Node host (Render, Railway, EC2, etc.), pointing `VITE_API_URL` at your deployed API URL.

---

## 🔑 Roles & what each can do

| Role | Capabilities |
|---|---|
| **Customer** | Browse/search properties, save to wishlist, send enquiries, track enquiry status |
| **Owner** | Post/manage own listings (subject to approval), view leads, manage subscription |
| **Agent** | Same as Owner, plus public agent profile & reviews |
| **Builder** | Same as Owner, plus public builder/company profile, project reviews |
| **Super Admin** | Approve/reject listings, manage users (verify/activate/deactivate), manage subscription packages, manage ads, manage CMS/blog/FAQ content, view analytics dashboard, export CSV reports |

---

## 🎨 Design

The UI uses a custom "Esteva" visual identity — a deep forest ink/brass color palette with **Fraunces** (display serif) and **Inter** (UI) typography, and a signature "price ledger tag" treatment on property cards — rather than a generic Bootstrap-style template.

---

## 🔒 Security notes for production

- Change `JWT_SECRET` to a long random value before deploying.
- Set `NODE_ENV=production` in `server/.env` (enables secure cookies, hides stack traces).
- Put the API behind HTTPS in production (cookies are marked `secure` automatically when `NODE_ENV=production`).
- Review and tighten `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MIN` for your expected traffic.
- Add real SMTP/SMS/payment credentials as described above before launch.

---

## 📖 A note on scope

This is a large, genuinely functional MERN application covering the full SRS feature set. A couple of pragmatic choices were made so the whole thing works end-to-end without external paid accounts (see the mocked-services table above) — everything else (auth, roles, listings, approval workflow, search/filter, leads, wishlist, subscriptions, reviews, analytics, CMS, ads, notifications) is fully implemented and wired between frontend and backend.
