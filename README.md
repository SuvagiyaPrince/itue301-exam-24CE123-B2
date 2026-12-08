# SwiftParcel — Courier Booking & Tracking System

Full-stack logistics SaaS platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)** featuring a **dark glassmorphism UI**, JWT authentication, role-based access control, schema validation (up to 100 kg), `node-cache` in-memory caching, and asynchronous event-driven notifications via Node.js `EventEmitter`.

---

## Features & UI Overview

- **Dark Glassmorphism Design System:** Deep navy surfaces (`#090D18` / `#111827`), frosted glass panels, neon lime (`#B7FF35`) primary actions, electric blue (`#3B82F6`) accents, responsive sidebar & top navbar, and skeleton loaders.
- **Customer Dashboard (`/dashboard`):** Live shipment statistics (Total, Pending, In Transit, Delivered), status breakdown bars, recent parcel activity, and active tracking timeline.
- **Book Parcel (`/book`):** Operational hub selector, Standard & Express (1.5×) delivery tiers, 0.1–100 kg weight validation, automatic charge calculation, and sender summary.
- **My Parcels (`/my-parcels`):** Search by tracking ID/city/hub, status filter dropdown, parcel tracking timeline modal, and cancellation for `booked` parcels.
- **Agent Operations Panel (`/agent`, lazy-loaded):** Customer parcel dispatch queue (`GET /api/v1/parcels`), one-click status progression (`booked` → `in-transit` → `out-for-delivery` → `delivered`), hub operational toggles (`PATCH /api/v1/hubs/:id`), and session activity log.

---

## Project Structure

```text
.
├── backend/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookingForm.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── FilterDropdown.jsx
│   │   │   ├── LoadingSkeleton.jsx
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   ├── ProfileMenu.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── TrackingTimeline.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a customer account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub operational status &amp; invalidate cache |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel (0.1–100 kg) &amp; emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels |
| `GET` | `/api/v1/parcels` | Agent | List all customer parcels for dispatch |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Customer | Cancel a `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel status along delivery pipeline |

---

## MongoDB Setup Steps

1. Start your local MongoDB server (`mongod` / MongoDB Windows Service on port `27017`) or configure a MongoDB Atlas URI.
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_here
   PORT=5000
   ```
3. Seed initial Hubs (7 operational + 1 non-operational), a sample Customer, a Delivery Agent (`role: 'agent'` inserted directly in MongoDB), and sample Parcels:
   ```bash
   cd backend
   npm run seed
   ```
   - Demo Customer: `aarav@swiftparcel.in` / `password123`
   - Demo Agent: `agent@swiftparcel.in` / `agent123`

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API server starts on `http://127.0.0.1:5000` (configured via `PORT` in `backend/.env`).

### Frontend
1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://127.0.0.1:5000
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   To create a production build:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`) before and after converting `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) |
| --- | --- | --- |
| Before lazy loading (static import) | 177.27 kB (gzip: 57.09 kB) | — (bundled inside main chunk) |
| After lazy loading (`React.lazy` + `Suspense`) | 177.65 kB (gzip: 57.42 kB) | 0.96 kB (gzip: 0.47 kB) |

*(Note: After enabling code splitting, Vite splits `AgentPanel` into its own `0.96 kB` on-demand chunk that is only downloaded when navigating to `/agent`; the tiny `+0.38 kB` in `index` comes from Vite's async chunk preload helper.)*

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model. It models distinct domain resources with clean URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels`), applies semantically appropriate HTTP verbs (`GET`, `POST`, `PATCH`), and returns standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without embedding HATEOAS hypermedia control links (Level 3).

---

## Task 5(b): Cache Response-Time Evidence (`GET /api/v1/hubs`)

Measured across 3 cache `MISS` requests (queried from MongoDB after startup and `PATCH /api/v1/hubs/:id` invalidation) and 3 cache `HIT` requests (served from `node-cache` with 60s TTL):

| Trial | Cache `MISS` Response Time (ms) | Cache `HIT` Response Time (ms) |
| --- | --- | --- |
| Request 1 | 17.24 ms | 1.74 ms |
| Request 2 | 3.45 ms | 2.07 ms |
| Request 3 | 3.13 ms | 1.22 ms |
| **Average** | **7.94 ms** | **1.68 ms** |

Cache `HIT` responses are roughly 4.7× faster on average because serving serialized hub data directly from in-process RAM via `node-cache` avoids MongoDB query execution, network/socket round-trips, and Mongoose/BSON overhead.

---

## Task 5(d): Scaling Analysis

Running 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance maintains isolated local memory: a `PATCH /api/v1/hubs/:id` cache invalidation on one instance leaves stale hub data in the other two instances, and `parcel-booked` events emitted on one instance cannot be observed or recovered if that instance crashes or scales down. Under **stateless service design**, application instances must hold no shared or durable state in process memory so any instance can serve any request interchangeably. Therefore, `node-cache` should be replaced with a centralized distributed cache such as **Redis**, and the in-process `EventEmitter` should be replaced with an external durable message broker or job queue such as **BullMQ (Redis)**, **RabbitMQ**, or **Apache Kafka** consumed by dedicated background workers.
