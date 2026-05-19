# SakhiLink
## Ethical Rural Artisan Commerce & Trust Network
### A PANS Foundation Initiative

> *"Every rupee is accounted for. Every artisan is named. Every product tells a story."*

---

## Table of Contents

1. [What is SakhiLink?](#1-what-is-sakhilink)
2. [The Problem We Solve](#2-the-problem-we-solve)
3. [System Architecture](#3-system-architecture)
4. [Platform Modules](#4-platform-modules)
5. [Tech Stack](#5-tech-stack)
6. [Database Schema](#6-database-schema)
7. [API Reference](#7-api-reference)
8. [Allocation Engine](#8-order-allocation-engine)
9. [Authentication & RBAC](#9-authentication--rbac)
10. [Real-time System](#10-real-time-system-socketio)
11. [Running the System](#11-running-the-system)
12. [Village Clusters & Seed Data](#12-village-clusters--seed-data)
13. [Design Philosophy](#13-design-philosophy)
14. [PANS Foundation](#14-pans-foundation)

---

## 1. What is SakhiLink?

SakhiLink is not a generic e-commerce platform. It is a **trust infrastructure** built specifically for rural women artisans across India — enabling transparent, fair, and dignity-driven commerce between artisans, village leaders, NGOs, and customers.

Built for **PANS Foundation** (People's Awareness Network Society), SakhiLink addresses a fundamental problem: rural artisans produce beautiful handmade goods but are chronically underpaid through exploitative middlemen chains. SakhiLink eliminates that exploitation with:

- **Full wage transparency** — every rupee's destination is publicly visible
- **Named artisan storytelling** — buyers know exactly who made their product
- **Intelligent order allocation** — AI-scored matching sends orders to the best artisan, fairly
- **Offline-first leader app** — village coordinators can work without stable internet
- **Zero payment delays** — wages are released automatically within 3 days of delivery
- **Accessibility by design** — supports IVR voice calls and SMS for artisans without smartphones

---

## 2. The Problem We Solve

Rural artisans in India face a systemic chain of exploitation:

```
Customer pays ₹1,500
  ↓ Retailer takes ₹400
  ↓ Wholesaler takes ₹350
  ↓ Middleman takes ₹300
  Artisan receives ₹450  ← 30% of what was paid
```

SakhiLink replaces the entire chain:

```
Customer pays ₹1,500
  Materials:         ₹300  (20%)
  Transport:         ₹100  (6.7%)
  Leader Fee:        ₹100  (6.7%)
  Platform Fee:      ₹100  (6.7%)
  ──────────────────────────────
  Artisan receives:  ₹900  (60%)  ← guaranteed, verified, on-time
```

Every transaction is auditable, publicly visible, and printable for offline verification.

---

## 3. System Architecture

SakhiLink is a **modular monorepo** managed with Turborepo. All apps and shared packages share code, types, and configuration from a single repository.

```
SakhiLink/
├── apps/
│   ├── customer-web/        # Next.js 15 — Customer marketplace (PWA, port 3000)
│   ├── admin-dashboard/     # Next.js 15 — NGO operations dashboard (port 3001)
│   ├── leader-app/          # React Native (Expo) — Village leader mobile app
│   ├── api-gateway/         # Express.js + Socket.IO — REST API backend (port 4000)
│   └── ai-services/         # FastAPI (Python) — AI analytics microservices (port 8000)
│
├── packages/
│   ├── database/            # Prisma ORM schema + migrations + seed data
│   ├── shared/              # TypeScript types, constants, utility functions
│   ├── auth/                # JWT generation, verification, RBAC middleware
│   ├── ui/                  # Shared React component design system
│   └── notifications/       # SMS/Voice/Push notification service abstraction
│
├── docker-compose.yml       # Orchestrates PostgreSQL, Redis, and all services
├── turbo.json               # Turborepo pipeline configuration
└── .env                     # Environment variables (single source of truth)
```

### Data Flow

```
Customer Browser (Next.js 15)
        │  HTTP/REST
        ▼
API Gateway (Express + Socket.IO :4000)
        │           │
        │     WebSocket ──► Customer, Admin, Leader (real-time updates)
        │
   ┌────┴──────────────────────┐
   │                           │
PostgreSQL :5433          Redis :6379
(Prisma ORM)           (Cache + Pub/Sub)
   │
   └── Audit logs, Wage splits, Tasks, Notifications
```

---

## 4. Platform Modules

### Module 1 — Customer Marketplace (`apps/customer-web`)

A full-featured, production-quality e-commerce storefront built with Next.js 15, TailwindCSS, Framer Motion, and Zustand.

**Key pages:**
| Route | Description |
|---|---|
| `/` | Homepage with hero, featured products, cluster showcase |
| `/marketplace` | Full product listing with category/craft/price filters |
| `/product/[slug]` | Product detail: artisan story, craft heritage, production timeline |
| `/clusters` | Interactive map of all 5 village clusters |
| `/artisans` | Profiles of all artisans with skills and ratings |
| `/cart` | Cart with live item count, fees, and wage transparency |
| `/checkout` | 2-step checkout: shipping → review → place order |
| `/orders/[id]` | Real-time order tracking with production timeline |
| `/track` | Public order tracking by order number (no login required) |
| `/account` | Login, register, order history |
| `/search` | Live search powered by API |
| `/wishlist` | Saved products (persisted in Zustand) |
| `/wage-transparency` | Public breakdown of how wages work |
| `/about`, `/impact`, `/fair-trade`, `/crafts` | Mission and story pages |

**Technical features:**
- Custom API client (`src/lib/api.ts`) with automatic JWT refresh on 401
- Zustand stores for cart, wishlist, and auth — persisted in `localStorage`
- Custom React hooks (`useProducts`, `useClusters`, `useOrder`, `useTrackOrder`)
- PWA manifest + service worker for offline browsing
- React Hot Toast for non-intrusive notifications

---

### Module 2 — Order Allocation Engine (`apps/api-gateway/src/services/allocationEngine.ts`)

The most technically sophisticated module. Every time an order is placed, the engine automatically assigns the order to the best-matching artisan cluster and creates individual production tasks.

**Triggered automatically** on every `POST /api/orders`. Runs asynchronously so the customer gets instant order confirmation while allocation completes in the background (~1–2 seconds).

**Full details in [Section 8](#8-order-allocation-engine).**

---

### Module 3 — Village Leader App (`apps/leader-app`)

A React Native (Expo) mobile application for the village coordinator. Runs on physical Android/iOS devices via Expo Go during development.

**Features:**
- **Login screen** — phone-based authentication, no password required in dev mode
- **Orders tab** — live list of all active orders for the cluster with status, progress bars, and days remaining
- **Mark Complete button** — calls `PATCH /api/leader/orders/:id/mark-complete`, advances order to next stage, sends customer notification
- **Upload Photo button** — logs a production update via `POST /api/leader/orders/:id/upload-photo`
- **Artisans tab** — live roster of all artisans with availability, craft type, quality rating, current workload
- **Inventory tab** — cluster material inventory with low-stock alerts
- **Notification bell** — real-time badge count, slide-up modal with read/unread states
- **Pull-to-refresh** — reloads all data from live API
- **Offline fallback** — falls back to cached data when network is unavailable

**API connection for physical devices:**  
The app uses the host machine's Wi-Fi IP address. Update `HOST_IP` at the top of `App.tsx` to match your machine's IP (shown in the Metro QR code URL, e.g. `192.168.88.3`).

```typescript
// apps/leader-app/App.tsx
const HOST_IP = '192.168.88.3'; // ← your computer's Wi-Fi IP
const API_BASE = `http://${HOST_IP}:4000/api`;
```

---

### Module 4 — Artisan Trust & Accessibility Layer

Designed for artisans who do not own smartphones:

- **IVR voice notification architecture** — Twilio-ready placeholders for automated voice calls
  ```
  "Namaste Sunita ji. Aapka order number 142 complete ho gaya.
   Payment ₹620 aapke khate mein bheja ja raha hai."
  ```
- **SMS workflow** — Twilio SMS API integration points
- **Printable payout summaries** — generated from leader app for offline wage verification
- **Shared-device workflows** — leader can log updates on behalf of artisans
- **QR-code work slips** — artisans receive printed task cards

---

### Module 5 — Transparent Wage System (`apps/api-gateway/src/routes/wages.ts`)

Every order has a mathematically verified, publicly auditable wage breakdown.

**Wage split formula:**
```
Customer Total         = Subtotal + Delivery Fee + Platform Fee (6.67%)
Artisan Share (60%)    = distributed proportionally to task hours
Leader Fee (6.67%)     = paid to village coordinator
Materials (≈15%)       = raw material costs
Platform Fee (6.67%)   = platform sustainability
```

**API endpoints:**
- `GET /api/wages/order/:orderId` — full breakdown with per-artisan amounts
- `GET /api/wages/artisan/my` — authenticated artisan's earnings history
- `POST /api/wages/release/:wageId` — admin releases a pending payment
- `GET /api/wages/audit/:orderId` — immutable audit trail of all wage events

All wage splits are stored in the `WageSplit` table with `paymentStatus` (`PENDING` → `PROCESSING` → `COMPLETED`). Payment logs are immutable.

---

### Module 6 — Digital Artisan Passport

Every product carries a verifiable provenance chain:

```
Product Page
  └── Artisan: Sunita Waghmare, Wardha, Maharashtra
      └── Cluster: Nandgaon Embroidery Collective
          └── Craft: Warli Embroidery (15 years)
              └── Production Timeline:
                  ✓ May 10 — Assigned to Sunita
                  ✓ May 11 — Work begun (photo uploaded)
                  ✓ May 14 — Quality verified by leader
                  ✓ May 15 — Packed
                  → May 16 — Shipped
```

Production updates are stored in `ProductionUpdate` records with timestamps, stage names, notes, and photo URLs (S3-ready).

---

### Module 7 — NGO Admin Dashboard (`apps/admin-dashboard`)

A comprehensive Next.js 15 operations center for PANS Foundation staff.

**Pages:**
| Route | Description |
|---|---|
| `/dashboard` | Live overview: total orders, artisans, disbursed wages, cluster charts, pending payments with "Release" buttons |
| `/dashboard/orders` | Paginated orders list, search, status filter, "Advance Status" button, detail modal |
| `/dashboard/artisans` | All artisan cards with availability, skill, quality score, earnings |
| `/dashboard/clusters` | Village cluster health metrics |
| `/dashboard/wages` | Wage distribution analytics and payment queue |
| `/dashboard/fulfillment` | Production pipeline view |
| `/dashboard/analytics` | Charts and trend analysis |
| `/dashboard/audit` | Full audit log with filters |
| `/dashboard/reports` | Export and reporting |

**Authentication:**  
The admin dashboard auto-logs in via `POST /api/admin/dev-login` — no password required in development. The JWT is stored in `localStorage` and automatically refreshed on 401.

---

### Module 8 — AI & Analytics Services (`apps/ai-services`)

A FastAPI Python microservice with the following planned endpoints:

| Endpoint | Description |
|---|---|
| `POST /ai/predict-delay` | Delivery delay risk prediction based on cluster workload, craft complexity, and seasonality |
| `POST /ai/demand-forecast` | 30/60/90 day demand forecast per product category |
| `POST /ai/capacity-plan` | Cluster utilization optimization recommendations |
| `POST /ai/wage-anomaly` | Detects unusual wage patterns that may indicate underpayment |
| `GET /ai/cluster-insights/:clusterId` | AI-generated natural language summary of cluster performance |

---

## 5. Tech Stack

| Layer | Technology | Details |
|---|---|---|
| **Customer Frontend** | Next.js 15, TypeScript | App Router, Server + Client Components |
| **Admin Frontend** | Next.js 15, Recharts | Chart-heavy analytics dashboard |
| **Leader App** | React Native, Expo | Cross-platform iOS/Android mobile app |
| **Styling** | TailwindCSS | Custom design tokens (maroon, terracotta, cream palette) |
| **Animations** | Framer Motion | Page transitions and micro-interactions |
| **UI Components** | ShadCN UI, Lucide React | Accessible, unstyled primitives |
| **State Management** | Zustand | Cart, wishlist, auth stores with localStorage persistence |
| **API Client** | Custom `apiFetch` | JWT refresh, typed endpoints, error handling |
| **Backend API** | Express.js, TypeScript | REST API with clean architecture |
| **Real-time** | Socket.IO | WebSocket rooms per order and cluster |
| **AI Services** | FastAPI, Python 3.11 | Async microservice with Uvicorn |
| **Database** | PostgreSQL 16 | 18 models, full relational integrity |
| **ORM** | Prisma | Type-safe queries, migrations, seeding |
| **Cache** | Redis 7 | Session cache, pub/sub, rate limiting |
| **Auth** | JWT + bcrypt | Access token (15min) + Refresh token (7d) |
| **RBAC** | Custom middleware | Role-based route protection |
| **Monorepo** | Turborepo | Parallel builds, shared packages |
| **Package Manager** | npm workspaces | Shared `node_modules` hoisting |
| **Containerization** | Docker, Docker Compose | Single `docker compose up` deployment |
| **Offline** | Service Workers, IndexedDB | PWA for customer; offline fallback for leader |
| **Notifications** | In-app + Twilio-ready | SMS/IVR placeholder architecture |

---

## 6. Database Schema

The database has 18 Prisma models across 5 domains:

### User & Auth Domain
```
User
  id, email, phone, passwordHash, name, avatarUrl
  role: CUSTOMER | ARTISAN | LEADER | NGO_ADMIN | SUPER_ADMIN
  isActive, isVerified, preferredLanguage, lastLoginAt

RefreshToken
  token, userId → User, expiresAt, revokedAt
```

### Commerce Domain
```
Product
  id, clusterId → VillageCluster, name, slug, description, story
  craftType: EMBROIDERY | WEAVING | POTTERY | BLOCK_PRINTING | JEWELRY | ...
  price, comparePrice, materials[], colors[]
  isHandmade, isWomenLed, isFairTrade, isFeatured
  stockQuantity, estimatedHours

Order
  id, orderNumber (SL-XXXX-XXXX), customerId → User
  clusterId → VillageCluster (auto-assigned by allocation engine)
  leaderId → Leader
  status: PENDING → CONFIRMED → ALLOCATED → IN_PRODUCTION
           → QUALITY_CHECK → PACKED → SHIPPED → DELIVERED
  paymentStatus: PENDING → PROCESSING → COMPLETED → REFUNDED
  subtotal, deliveryFee, platformFee, totalAmount
  shippingName, shippingPhone, shippingAddress, shippingCity, shippingState, shippingPincode
  allocationExplanation, allocationScore (from engine)

OrderItem
  orderId → Order, productId → Product
  quantity, unitPrice, totalPrice

WishlistItem
  userId → User, productId → Product
```

### Village Operations Domain
```
VillageCluster
  id, name, district, state, pincode
  primaryCraft, secondaryCraft
  totalArtisans, activeArtisans, avgMonthlyOrders, trustScore
  latitude, longitude (for map features)

Artisan
  id, userId → User, clusterId → VillageCluster
  primaryCraft, secondaryCraft
  skillLevel (1–5), qualityRating, deliveryRating
  currentWorkload, maxWorkload, completionRate
  totalOrdersCompleted, totalEarnings, isAvailable

Leader
  id, userId → User, clusterId → VillageCluster

Task
  id, orderId → Order, artisanId → Artisan, leaderId → Leader
  craftType, description, status: UNASSIGNED → ASSIGNED → IN_PROGRESS → COMPLETED
  estimatedHours, actualHours, dueDate, completedAt

ProductionUpdate
  id, orderId → Order
  stage, notes, photoUrls[], timestamp, updatedBy → User
```

### Finance Domain
```
WageSplit
  id, orderId → Order, artisanId → Artisan
  grossAmount, deductions, finalAmount
  paymentStatus: PENDING → PROCESSING → COMPLETED
  paymentMethod, paidAt

PaymentLog
  id, wageSplitId → WageSplit
  amount, method, reference, status, timestamp
  (immutable audit record)

Inventory
  id, clusterId → VillageCluster, productId → Product
  quantity, unit, lowStockThreshold, lastUpdated
```

### Trust & Audit Domain
```
Notification
  id, userId → User, title, body
  type, channel: IN_APP | SMS | PUSH | IVR
  status: PENDING | DELIVERED | READ
  readAt, createdAt

AuditLog
  id, userId → User, action, entity, entityId
  oldData (JSON), newData (JSON), ipAddress
  createdAt (immutable — never updated or deleted)

Rating
  id, orderId → Order, customerId → User, artisanId → Artisan
  qualityScore, deliveryScore, communicationScore
  review, photos[]
```

---

## 7. API Reference

All endpoints are prefixed with `http://localhost:4000/api`.

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/login` | — | Login with email/phone + password |
| POST | `/auth/refresh` | — | Refresh access token |
| POST | `/auth/logout` | ✓ | Revoke refresh token |
| GET | `/auth/me` | ✓ | Get current user profile |

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/products` | — | List products (query: `search`, `craftType`, `category`, `isFeatured`, `clusterId`, `page`, `limit`) |
| GET | `/products/:slug` | — | Product detail with artisan and cluster info |
| POST | `/products` | Admin | Create product |
| PATCH | `/products/:id` | Admin | Update product |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/orders` | Customer | Place order → auto-allocates cluster + artisans |
| GET | `/orders` | Admin/Leader | List all orders (paginated, filterable) |
| GET | `/orders/my` | Customer | Customer's own orders |
| GET | `/orders/track/:orderNumber` | — | Public order tracking |
| GET | `/orders/:id` | ✓ | Order detail |
| PATCH | `/orders/:id/status` | Admin/Leader | Advance order status |
| GET | `/orders/wage-breakdown/:id` | ✓ | Full wage breakdown for order |
| POST | `/orders/reallocate-unassigned` | Admin | Fix existing unallocated orders |

### Allocation
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/allocation/auto` | Admin | Manually trigger auto-allocation |
| POST | `/allocation/manual` | Leader/Admin | Override allocation with specific artisans |
| GET | `/allocation/suggest/:orderId` | Leader/Admin | Get allocation suggestions without committing |

### Leader App
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/leader/dev-login` | — | Quick auth (dev — no password needed) |
| GET | `/leader/overview` | Leader | Full cluster overview (orders + artisans + inventory + notifications) |
| GET | `/leader/dashboard` | Leader | Detailed dashboard stats |
| PATCH | `/leader/orders/:id/mark-complete` | Leader | Advance order stage + notify customer |
| POST | `/leader/orders/:id/upload-photo` | Leader | Log production update + photo |
| GET | `/leader/notifications` | Leader | Notification list with unread count |
| PATCH | `/leader/notifications/:id/read` | Leader | Mark notification read |
| PATCH | `/leader/notifications/read-all` | Leader | Mark all notifications read |
| PATCH | `/leader/tasks/:taskId` | Leader | Update task status/artisan |
| POST | `/leader/production-update` | Leader | Add production stage update |
| GET | `/leader/cluster/workload` | Leader | Artisan workload summary |
| GET | `/leader/inventory` | Leader | Cluster inventory |

### Admin Dashboard
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/admin/dev-login` | — | Quick auth (dev — no password needed) |
| GET | `/admin/overview` | Admin | Platform-wide stats, recent orders, pending payments |
| GET | `/admin/audit-logs` | Admin | Paginated immutable audit log |
| GET | `/admin/clusters` | Admin | All clusters with metrics |
| GET | `/admin/wage-report` | Admin | Wage distribution report |
| GET | `/admin/artisan-participation` | Admin | Participation analytics |

### Wages
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/wages/order/:orderId` | ✓ | Full wage breakdown |
| GET | `/wages/artisan/my` | Artisan | My earnings history |
| POST | `/wages/:wageSplitId/release` | Admin | Release pending payment |
| GET | `/wages/audit/:orderId` | Admin | Wage audit trail |

### Clusters & Artisans
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/clusters` | — | All village clusters |
| GET | `/clusters/:id` | — | Cluster detail with artisans |
| GET | `/artisans` | Admin/Leader | All artisans (with filters) |
| GET | `/artisans/public` | — | Public artisan profiles (for marketplace) |
| GET | `/artisans/my` | Artisan | My artisan profile |

---

## 8. Order Allocation Engine

**File:** `apps/api-gateway/src/services/allocationEngine.ts`

The allocation engine is the heart of SakhiLink's fairness infrastructure. It runs automatically every time a new order is placed.

### How It Works

**Step 1 — Identify required crafts**  
Each ordered product has a `craftType` (e.g. `EMBROIDERY`, `POTTERY`). The engine collects the unique set of craft types needed for the order.

**Step 2 — Find eligible artisans**  
The engine queries all artisans who:
- Belong to the product's own cluster (strong preference via `productClusterIds`)
- Practice the required craft type
- Have remaining capacity (`currentWorkload < maxWorkload`)

**Step 3 — Score every artisan** using a 6-factor weighted formula:

```
Score = (skill/5 × 0.25)
      + (qualityRating/5 × 0.25)
      + (deliveryRating/5 × 0.15)
      + ((1 − workload/maxWorkload) × 0.20)
      + (completionRate/100 × 0.10)
      + (proximityBonus × 0.05)
      + 0.25 if artisan belongs to product's own cluster
      + 0.03 if newer artisan (fairness boost)
```

**Step 4 — Multi-task splitting**  
For orders with multiple craft types (e.g. a saree needing both `WEAVING` and `FINISHING`), the engine picks the best artisan *per craft type*. Each artisan gets a separate `Task` record.

**Step 5 — Determine primary cluster**  
The cluster with the most allocated artisans becomes the order's `clusterId`. Product-assigned clusters get a +5 bonus in this vote.

**Step 6 — Persist and notify**  
- Updates `Order.status` → `ALLOCATED`
- Sets `Order.clusterId`, `Order.allocationExplanation`, `Order.allocationScore`
- Creates `Task` records for each artisan
- Increments `Artisan.currentWorkload`
- Creates an `IN_APP` notification for the cluster leader
- Writes an immutable `AuditLog` entry

### Example Allocation Output

```
Order SL-MPCJNY91-E2C2 placed for: Warli Forest Tote Bag

Allocation Engine Output:
  Craft types needed: [EMBROIDERY]
  Product cluster:    cluster-001 (Nandgaon Embroidery Collective)

  Artisan candidates:
    Sunita Waghmare  — score 1.17  (skill 5/5, quality 4.9★, free, product cluster match +0.25)
    Pramila Khatun   — score 0.82  (skill 4/5, quality 4.6★, 1 task)
    Geeta Wankhade   — score 0.78  (skill 4/5, quality 4.5★, free, fairness boost +0.03)

  Winner: Sunita Waghmare (score: 1.17)
  Cluster assigned: Nandgaon Embroidery Collective

  Task created: EMBROIDERY → Sunita Waghmare
  Order status: PENDING → ALLOCATED
  Leader notified: Savitri Devi
```

### Manual Override

Village leaders can override allocation:
```
POST /api/allocation/manual
{ "orderId": "...", "artisanIds": ["a1", "a3"] }
```
This deletes the auto-generated tasks and creates new ones with the specified artisans. All overrides are logged in the audit trail.

### Re-allocating Unassigned Orders

If any orders slip through without a cluster (e.g. during server restart), admins can re-run allocation:
```
POST /api/orders/reallocate-unassigned
```
This processes all `PENDING/CONFIRMED` orders where `clusterId IS NULL`.

---

## 9. Authentication & RBAC

**File:** `packages/auth/`

SakhiLink uses a dual-token JWT system:

```
Access Token  — expires in 15 minutes, sent with every API request
Refresh Token — expires in 7 days, stored in DB (refreshToken table)
```

**Token refresh flow:**
1. API request returns `401 Unauthorized`
2. Client calls `POST /api/auth/refresh` with the refresh token
3. Server validates the token (checks DB, verifies not revoked, checks expiry)
4. Returns a new access token (and rotates refresh token)
5. Client retries the original request

**Role hierarchy:**

| Role | Description | Access |
|---|---|---|
| `CUSTOMER` | End buyers | Place orders, view own orders, wishlist, account |
| `ARTISAN` | Rural craft workers | View own tasks and earnings |
| `LEADER` | Village coordinator | Leader app: manage cluster orders and artisans |
| `NGO_ADMIN` | PANS Foundation staff | Full admin dashboard access |
| `SUPER_ADMIN` | Platform administrator | All access including system config |

**RBAC middleware (`packages/auth/src/middleware.ts`):**
```typescript
// Protect a route to only allow leaders and admins:
router.get("/dashboard", authenticate, authorize("LEADER", "NGO_ADMIN"), handler);
```

**Dev login endpoints** (no password required — for development only):
- `POST /api/leader/dev-login` — auto-authenticates any LEADER user by phone
- `POST /api/admin/dev-login` — auto-authenticates any NGO_ADMIN user by email

---

## 10. Real-time System (Socket.IO)

**File:** `apps/api-gateway/src/socket.ts`

Socket.IO is initialized as a singleton in `socket.ts` to avoid circular import issues between `index.ts` and route files.

```typescript
import { setIo } from "./socket"; // always import from here, never from index.ts
```

### WebSocket Rooms

Clients can join specific rooms to receive targeted updates:

| Room | Event | Trigger |
|---|---|---|
| `order:{orderId}` | `order:statusUpdate` | When admin/leader advances order status |
| `order:{orderId}` | `production:update` | When leader logs a production stage |
| `cluster:{clusterId}` | `task:updated` | When a task is reassigned or completed |
| Global | `order:new` | New order placed (fallback if allocation fails) |
| Global | `order:allocated` | Order successfully allocated to cluster |
| Artisan-specific | `payment:released:{userId}` | Wage payment released to artisan |

### Joining a Room (Client-side)
```javascript
socket.emit("join:order", orderId);   // track a specific order
socket.emit("join:cluster", clusterId); // track a cluster's tasks
```

---

## 11. Running the System

### Prerequisites
- Node.js 18+
- Docker Desktop (for PostgreSQL and Redis)
- Expo Go app on your phone (for leader app)

### Step 1 — Clone and install

```bash
git clone https://github.com/pans-foundation/sakhilink.git
cd sakhilink
npm install
```

### Step 2 — Start Docker services (PostgreSQL + Redis)

```bash
docker compose up postgres redis -d
```

Postgres will be available at `localhost:5433` with:
- Database: `sakhilink`
- User: `postgres`
- Password: `sakhilink_dev_pass` (set via `POSTGRES_PASSWORD` in `.env`)

### Step 3 — Set up database

```bash
cd packages/database
npx prisma generate
npx prisma db push
npx ts-node prisma/seed.ts   # seeds 5 clusters, 7 products, 12 users, 7 artisans
```

### Step 4 — Start the API gateway

```bash
cd apps/api-gateway

# Set environment variables
$env:DATABASE_URL = "postgresql://postgres:sakhilink_dev_pass@localhost:5433/sakhilink"
$env:JWT_SECRET = "<your-secret>"
$env:JWT_REFRESH_SECRET = "<your-refresh-secret>"

npm run dev   # starts on port 4000
```

### Step 5 — Start the web apps

```bash
# Customer marketplace (port 3000)
cd apps/customer-web
npm run dev

# Admin dashboard (port 3001)
cd apps/admin-dashboard
npm run dev
```

### Step 6 — Run the leader app

```bash
cd apps/leader-app

# Edit App.tsx — set HOST_IP to your machine's Wi-Fi IP
# const HOST_IP = '192.168.88.3'; // shown in Metro QR URL

npm run android   # opens on connected Android device
# or
npm run ios       # opens on iOS simulator
```

### Step 7 — Verify everything is working

```bash
# Health check
curl http://localhost:4000/health

# Test allocation engine
curl -X POST http://localhost:4000/api/admin/dev-login -H "Content-Type: application/json" -d "{}"
# Use returned token to test order creation
```

### Full Docker Deployment

```bash
docker compose up -d   # starts all services including api-gateway and customer-web
```

### Environment Variables (`.env`)

```env
# Database
DATABASE_URL="postgresql://postgres:sakhilink_dev_pass@localhost:5433/sakhilink"
REDIS_URL="redis://localhost:6379"

# Auth
JWT_SECRET="<64-char-hex>"
JWT_REFRESH_SECRET="<64-char-hex>"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# App URLs
NEXT_PUBLIC_API_URL="http://localhost:4000/api"
NEXT_PUBLIC_WS_URL="ws://localhost:4000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# API Port
API_PORT=4000
```

---

## 12. Village Clusters & Seed Data

The seed script (`packages/database/prisma/seed.ts`) creates:

**5 Village Clusters:**
| Cluster | Location | Primary Craft | Artisans |
|---|---|---|---|
| Nandgaon Embroidery Collective | Wardha, Maharashtra | Embroidery | 140 |
| Karigari Weaving Circle | Bhagalpur, Bihar | Tussar Silk Weaving | 200 |
| Mitti Kala Pottery Guild | Khurja, Uttar Pradesh | Blue Pottery | 85 |
| Rangoli Block Print Village | Bagru, Rajasthan | Block Printing | 120 |
| Dhokra Metal Art Circle | Bastar, Chhattisgarh | Dhokra Metalwork | 60 |

**6 Products** (one per cluster, plus one extra):
| Product | Cluster | Price | Craft |
|---|---|---|---|
| Warli Forest Tote Bag | Nandgaon | ₹1,499 | Embroidery |
| Mirror Work Cushion Set | Nandgaon | ₹2,200 | Embroidery |
| Tussar Silk Saree — Peacock | Karigari | ₹8,500 | Weaving |
| Blue Pottery Chai Set | Mitti Kala | ₹1,800 | Pottery |
| Indigo Block Print Dupatta | Rangoli | ₹1,200 | Block Printing |
| Dhokra Forest Elephant | Dhokra | ₹3,500 | Jewelry |

**12 Users across all roles:**
| Role | Count | Test Credentials |
|---|---|---|
| CUSTOMER | 3 | Register via `/account` page |
| ARTISAN | 7 | Internal (managed via admin) |
| LEADER | 3 | `+919876543201`, `+919876543202`, `+919876543203` |
| NGO_ADMIN | 1 | `admin@pansfoundation.org` (dev-login, no password) |

---

## 13. Design Philosophy

Every design decision in SakhiLink reflects its values:

**Dignity over anonymity**  
Every artisan is a named, photographed individual — never "Artisan #4". Product pages show the artisan's face, village, years of experience, and the story behind each piece.

**Transparency by default**  
Wage breakdowns are not buried in settings — they are displayed prominently on every product page and order receipt. There are no "fees" hidden in fine print.

**Warmth in the interface**  
The colour palette — terracotta, maroon, cream, gold, and leaf green — is drawn directly from the natural dyes and earthy materials used by Indian artisans. The UI feels like the craft it sells.

**Accessibility for low-literacy users**  
Icons accompany every label. Buttons have large touch targets. The leader app avoids jargon and uses visual progress indicators instead of status codes.

**Low digital dependency**  
The leader app degrades gracefully offline. Artisans who lack smartphones are supported through the leader's shared device, IVR voice calls, printed payout slips, and QR-code work cards.

**Colour tokens** (defined in `tailwind.config.js`):
```
maroon        #6B2D2D   (primary — brand identity)
terracotta    #C17A5B   (accent — product warmth)
cream         #F9F7F1   (background — paper feel)
gold          #D4A853   (highlight — prosperity)
leaf-green    #4A6741   (success — sustainable)
warm-gray     #8B7355   (secondary text)
beige         #E8E3D9   (borders, dividers)
charcoal      #2D2D2D   (body text)
```

---

## 14. PANS Foundation

**PANS Foundation** (People's Awareness Network Society) is an NGO dedicated to empowering rural communities across India through education, livelihood programs, digital literacy, and ethical commerce.

SakhiLink is PANS Foundation's flagship technology initiative — bringing fair trade principles, artisan dignity, and wage transparency to scale through technology that works even in villages with intermittent internet.

**Core commitments:**
- Minimum 60% of every sale goes directly to the artisan
- Zero payment delays — wages released within 3 days of delivery
- Full supply-chain transparency — every step is logged and publicly auditable
- Digital inclusion — platform works for artisans without smartphones
- Community governance — village leaders manage their own clusters

---

## Contributing

This is a production codebase maintained by the PANS Foundation technology team. For contributions, bug reports, or partnership inquiries, please open a GitHub issue.

---

*SakhiLink — Where every stitch, every weave, every clay vessel carries dignity.*

---

**Ports summary:**
| Service | Port | Command |
|---|---|---|
| Customer Web | 3000 | `cd apps/customer-web && npm run dev` |
| Admin Dashboard | 3001 | `cd apps/admin-dashboard && npm run dev` |
| API Gateway | 4000 | `cd apps/api-gateway && npm run dev` |
| AI Services | 8000 | `cd apps/ai-services && python main.py` |
| PostgreSQL | 5433 | `docker compose up postgres -d` |
| Redis | 6379 | `docker compose up redis -d` |
| Leader App | Expo | `cd apps/leader-app && npm run android` |
