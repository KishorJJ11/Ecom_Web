# MethaKadai — Full-Stack MERN Mattress E-Commerce Platform

MethaKadai is a functional full-stack MERN (MongoDB, Express.js, React.js, Node.js) e-commerce web application built for browsing, configuring, and ordering mattresses and sleep accessories with secure authentication, variant pricing, order tracking, and role-based admin management.

---

## 1. Project Description & Features

### Problem Statement
Local mattress retailers need a straightforward online storefront where shoppers can compare sizes and thickness variants with transparent pricing/discounts, place COD or UPI orders, and track delivery status — while store owners manage products, categories, and order fulfillment from a single protected dashboard.

### Core Features
- **Customer Storefront:** Browse mattress collections, filter by category, search live by name/material/category, preview multiple product images per card, and view thickness-specific MRP/price discounts.
- **Product Details & Variants:** Select mattress thickness options (`4 inch`, `6 inch`, `8 inch`, etc.) with live discount calculation, specifications, warranty details, Add to Cart, and Wishlist actions.
- **Authentication & Authorization:**
  - Signup & Login with `bcryptjs` password hashing and JWT bearer tokens.
  - Adaptive Email OTP verification (enabled automatically when SMTP credentials are configured in `server/.env`; gracefully falls back to validated email + password signup when SMTP is omitted).
  - Forgot Password & Reset Password via expiring 10-minute OTP.
  - Role-based access control (`user` vs `admin`).
- **Shopping Cart & Wishlist:** Variant-aware cart items (different thickness options of the same mattress are tracked separately), quantity updates, automatic savings calculation, and `localStorage` persistence.
- **Checkout & Orders:**
  - Auto-filled shipping details from the user profile.
  - Cash on Delivery (COD) and UPI QR checkout (with Transaction ID validation).
  - Server-side price & total recalculation against MongoDB product records (prevents client-side price tampering).
  - Optional server-side Telegram order alerts via environment variables (no secrets exposed in client code).
  - Order history with status badges and self-service cancellation for `Ordered` orders.
- **Profile Management:** Edit username, phone, delivery address, and avatar photo (base64 with 3 MB client limit); protected against role/password escalation.
- **Admin Dashboard:** Role-gated CRUD for products (including thickness variants), category management (deleting a category safely moves products to `General`), order list with status updates (`Ordered` → `Shipped` → `Delivered` / `Cancelled`), and order detail modal.

---

## 2. Technologies Used & Application Architecture

### Tech Stack
- **Frontend:** React 19, Vite (Rolldown), React Router v7, Axios, React Hot Toast, React Icons, `qrcode.react`
- **Backend:** Node.js (v22+), Express.js v5, Mongoose v9, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `nodemailer`
- **Database:** MongoDB (local or Atlas)
- **Testing:** Node.js built-in test runner (`node --test`) + `node:assert/strict`

### Architecture Overview

```mermaid
flowchart LR
    Client["React + Vite Frontend<br/>(methakadai/src)"]
    API["Centralized Axios Client<br/>(src/api/client.js + JWT)"]
    Express["Express.js REST API<br/>(server/app.js)"]
    MW["Middleware<br/>(CORS, JWT protect, adminOnly, errorHandler)"]
    Ctrl["Controllers & Validators<br/>(auth, products, orders, users)"]
    DB[("MongoDB<br/>(Users, Products, Orders)")]
    Ext["Optional Services<br/>(SMTP OTP / Telegram Alert)"]

    Client --> API
    API -->|HTTP + Bearer JWT| Express
    Express --> MW --> Ctrl
    Ctrl --> DB
    Ctrl -.->|env-configured| Ext
```

### Folder Structure
```text
.
├── methakadai/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/client.js       # Centralized Axios client & JWT interceptor
│   │   ├── components/         # Navbar, Cart, Wishlist, Checkout, ProductDetails, Profile, MyOrders, AdminOrders, etc.
│   │   ├── Styles/             # Component stylesheets
│   │   └── App.jsx             # Routes, auth modal, search/filter, cart & wishlist state
│   ├── .env.example
│   └── package.json
├── server/                     # Node.js + Express + MongoDB backend (MVC)
│   ├── config/
│   │   ├── db.js               # Mongoose connection
│   │   └── mailer.js           # Optional SMTP & Telegram helpers
│   ├── controllers/            # auth, product, order, user controllers
│   ├── middleware/             # auth (JWT/RBAC), errorHandler (404 + Mongoose mapping)
│   ├── models/                 # User, Product, Order schemas
│   ├── routes/                 # Modular Express routers
│   ├── tests/api.test.js       # Automated unit & HTTP integration tests
│   ├── utils/                  # otpStore (with TTL expiry), seedData
│   ├── validators/             # Request payload validators
│   ├── app.js                  # Exportable Express app
│   ├── server.js               # Server startup & env-based admin bootstrap
│   ├── seed.js                 # Database seeding CLI script
│   ├── .env.example
│   └── package.json
└── README.md
```

### Key API Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/ping` | Public | Server health check |
| `GET` | `/api/auth/config` | Public | Returns whether Email OTP is active |
| `POST` | `/api/signup` | Public | Register a new user account (`bcryptjs` hashed password) |
| `POST` | `/api/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Auth | Verify current JWT and return user profile |
| `POST` | `/api/send-otp` | Public | Send signup OTP (when SMTP is configured) |
| `POST` | `/api/forget-otp` | Public | Send password reset OTP |
| `POST` | `/api/reset-password` | Public | Reset password with valid OTP |
| `GET` | `/api/products` | Public | List products (supports `?category=` and `?search=`) |
| `GET` | `/api/products/:id` | Public | Get single product details |
| `POST` | `/api/products` | Admin | Create product with validation |
| `PUT` | `/api/products/:id` | Admin | Update product |
| `DELETE` | `/api/products/:id` | Admin | Delete product |
| `PUT` | `/api/categories/delete` | Admin | Move category products to `General` |
| `POST` | `/api/orders` | Auth | Place order (server recalculates total from DB) |
| `GET` | `/api/myorders` | Auth | Fetch logged-in user's orders |
| `PUT` | `/api/orders/:id/cancel` | Auth | Cancel own `Ordered` order |
| `GET` | `/api/orders` | Admin | List all customer orders |
| `PUT` | `/api/orders/:id/status` | Admin | Update order status |
| `GET/PUT` | `/api/users/:username` | Auth | View/update own profile (or Admin) |

---

## 3. Installation & Execution Instructions

### Prerequisites
- Node.js **v20+** (tested on **v22.18.0**)
- npm **v10+**
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas connection string

### 1. Clone the repository
```bash
git clone <YOUR_PUBLIC_GITHUB_REPO_URL>
cd <REPO_FOLDER_NAME>
```

### 2. Configure & start the backend
```bash
cd server
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
```
Edit `server/.env` and set at minimum:
- `MONGO_URI` (local or Atlas URI)
- `JWT_SECRET` (strong random string)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (optional — creates the admin account on startup)

Seed sample mattress products:
```bash
npm run seed
```

Start the API server:
```bash
npm run dev     # or: npm start
```
Backend runs at `http://localhost:5000` (check `http://localhost:5000/ping`).

### 3. Configure & start the frontend
Open a second terminal from the repository root:
```bash
cd methakadai
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
```
Ensure `methakadai/.env` has:
```env
VITE_API_URL=http://localhost:5000
```
Start the Vite dev server:
```bash
npm run dev
```
Open `http://localhost:5173`.

---

## 4. Screenshots / Demonstration

> **TODO before submitting:** Add screenshots in a `docs/screenshots/` folder and link them below (Storefront, Product Details with Thickness Selector, Cart/Checkout, My Orders, Admin Dashboard, and Code0 VS Code extension usage). Also include a live deployed link or short screen-recording link if available.

- **Live Demo:** `<ADD_LINK_OR_REMOVE>`
- **Video Walkthrough:** `<ADD_LINK_OR_REMOVE>`
- Storefront: `![Storefront](docs/screenshots/storefront.png)`
- Product Details: `![Product Details](docs/screenshots/product-details.png)`
- Checkout & Orders: `![Checkout](docs/screenshots/checkout.png)`
- Admin Dashboard: `![Admin Dashboard](docs/screenshots/admin-dashboard.png)`
- Code0 in VS Code: `![Code0 Workspace](docs/screenshots/code0-usage.png)`

---

## 5. Testing & Known Limitations

### Automated Verification
Run backend tests (uses Node's built-in test runner, no external DB needed):
```bash
cd server
npm test
```
What is covered in `server/tests/api.test.js` (13 tests, all passing):
- Input validators (`email`, `phone`, product payload, thickness options, order payload, UPI transaction ID rule)
- OTP store generation, verification, rejection of wrong codes, and cleanup
- RBAC `adminOnly` middleware (`403` for non-admin, allowed for admin)
- Centralized `errorHandler` mapping (`CastError` → `400`, duplicate key `11000` → `409`)
- HTTP route tests: `/ping`, `/api/auth/config`, unknown API route `404`, unauthenticated `401` enforcement on protected routes, and request validation on `/api/login` and `/api/signup`

Frontend verification:
```bash
cd methakadai
npm run lint    # ESLint (0 errors, 0 warnings)
npm run build   # Vite production bundle
```

### Manual Workflow Checklist
- Sign up & login as a standard user → verify JWT session persists across reload.
- Browse, search, and filter products by category.
- Open a product, switch thickness options, confirm price/MRP/discount updates, add multiple variants to Cart and Wishlist.
- Complete COD and UPI checkout → confirm server recalculates total and order appears in **My Orders**.
- Cancel an `Ordered` order → verify status updates to `Cancelled`.
- Log in as admin → add/edit/delete a product, delete a category, and update an order's status.

### Known Limitations
- **In-memory OTP Store:** OTP codes are kept in process memory with a 10-minute TTL; in a multi-instance deployment this should move to Redis or MongoDB with a TTL index.
- **Image Storage:** Profile avatars are stored as base64 strings (3 MB cap) and product images use external URLs; a production deployment should upload media to object storage (e.g., S3 / Cloudinary).
- **UPI Verification:** UPI checkout records the customer-submitted UTR/transaction ID for manual admin confirmation rather than integrating a live payment gateway webhook.
- **Test Coverage:** Current automated tests cover validators, middleware, OTP lifecycle, and HTTP auth/validation guards; full MongoDB CRUD integration tests can be added with `mongodb-memory-server`.
- **Rate Limiting:** Auth and OTP endpoints do not yet enforce request rate limiting (`express-rate-limit` would be the next hardening step).

---

## 6. Code0 (`frigga.code0`) Usage Experience

Extension used: [Code0 by Frigga Cloud Labs](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

> **Instructions (replace the placeholders below with your actual observations after running each activity in VS Code with Code0 before pushing/submitting):**

### Activity 1 — Repository Indexing & Architecture Review
- **Prompt / Action in Code0:** `<What you asked Code0 to inspect across server/ and methakadai/src/>`
- **How Code0 helped:** `<Actual suggestions/code-graph insights Code0 gave>`
- **What I independently verified:** `<Files/routes you checked manually, e.g., auth middleware & API client contract>`
- **Final outcome:** `<Any changes made or confirmed>`

### Activity 2 — Validation, Security & Error-Handling Audit
- **Prompt / Action in Code0:** `<What you asked Code0 to review in server/controllers/ and server/middleware/>`
- **How Code0 helped:** `<Actual edge cases or improvements Code0 flagged>`
- **What I independently verified:** `<How you tested them with npm test / curl / Postman>`
- **Final outcome:** `<Final fix or confirmation>`

### Activity 3 — Frontend–Backend Integration & Bug Trace
- **Prompt / Action in Code0:** `<Component/flow you traced with Code0, e.g., Cart variant keys, Checkout total, or Admin auth>`
- **How Code0 helped:** `<How Code0 mapped the flow across React and Express>`
- **What I independently verified:** `<Manual browser test + DevTools Network tab checks>`
- **Final outcome:** `<Bug fixed / workflow confirmed>`

### Activity 4 — Visual Git Diff Review & Documentation Check
- **Prompt / Action in Code0:** `<How you used Code0's Git/diff view and review before committing>`
- **How Code0 helped:** `<What Code0 highlighted in the diff or test coverage>`
- **What I independently verified:** `<Ran npm test, npm run lint, npm run build, checked no secrets in git diff>`
- **Final outcome:** `<Clean commit & ready for submission>`
