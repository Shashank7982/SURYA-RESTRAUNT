<div align="center">

<img src="src/assets/surya-logo-transparent.png" alt="Surya Indisches Restaurant Logo" width="160" />

# Surya Indisches Restaurant

**Authentische indische Küche in Salzburg** — Full-stack restaurant web application, online pickup ordering, table reservations, and live kitchen/operations workspaces.

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack_Start-1.168-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/start)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-7.7-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

[Features](#-features) • [Photo Gallery](#-photo-gallery) • [Architecture & Graphs](#-architecture--graphs) • [Routes & Roles](#-routes--roles) • [Getting Started](#-getting-started) • [Scripts](#-available-scripts)

</div>

---

## ✨ Features

- **Bilingual Experience (`DE` / `EN`)** — Persistent language switching via `localStorage` and cookies with zero-flash SSR hydration (`src/i18n/`).
- **Interactive Digital Menu (`/speisekarte`)** — Categorized authentic Indian dishes with 111+ optimized WebP dish photos, dietary tags, and search/filtering.
- **Server-Priced Pickup Ordering (`/bestellen`)** — Guests build pickup orders with cart persistence; prices are validated and computed server-side from MongoDB so client tampering is impossible.
- **Capacity-Aware Table Reservations (`/reservierung`)** — Authenticated guests book tables with real-time slot availability and capacity protection.
- **Live Kitchen Kanban (`/kueche`)** — Real-time order pipeline (`new` → `accepted` → `preparing` → `ready`) with strict role enforcement.
- **Operations & Handover (`/betrieb`)** — Manager/Owner workspace for handing over ready pickup orders, handling cancellations, and managing reservation statuses.
- **Owner Analytics Dashboard (`/inhaber`)** — Today's & monthly completed-order revenue, live kitchen queue metrics, best-selling dishes, and staff account provisioning.
- **Zero-Config Demo Mode (`DEMO_MODE=true`)** — Run locally with disposable in-memory data and pre-seeded staff accounts without needing a live MongoDB Atlas cluster.

---

## 📸 Photo Gallery

### Dining & Atmosphere

<table>
  <tr>
    <td align="center" width="33%">
      <img src="src/assets/home-hero-welcome.optimized.webp" alt="Surya Welcome" width="100%" />
      <br /><sub><b>Warm Welcome & Dining</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="src/assets/interior.jpg" alt="Restaurant Interior" width="100%" />
      <br /><sub><b>Salzburg Dining Room</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="src/assets/about-hero-feast.jpg" alt="Indian Feast" width="100%" />
      <br /><sub><b>Traditional Feast Spread</b></sub>
    </td>
  </tr>
</table>

### Signature Cuisine & Heritage

<table>
  <tr>
    <td align="center" width="25%">
      <img src="src/assets/home-hero-biryani.optimized.webp" alt="Dum Biryani" width="100%" />
      <br /><sub><b>Saffron Dum Biryani</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="src/assets/hero-curry.jpg" alt="Signature Curry" width="100%" />
      <br /><sub><b>Signature Curries</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="src/assets/tandoor.jpg" alt="Charcoal Tandoor" width="100%" />
      <br /><sub><b>Charcoal Tandoor</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="src/assets/shahi-paneer-home.jpg" alt="Shahi Paneer" width="100%" />
      <br /><sub><b>Shahi Paneer</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="src/assets/spices.jpg" alt="Indian Spices" width="100%" />
      <br /><sub><b>Whole Roasted Spices</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="src/assets/surya-owners.jpg" alt="Surya Owners" width="100%" />
      <br /><sub><b>Chefköchin Sonia Sahani</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="src/assets/restaurant-facility-01.optimized.webp" alt="Facility" width="100%" />
      <br /><sub><b>Evening Ambiance</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="src/assets/home-hero-flavours.optimized.webp" alt="Authentic Flavours" width="100%" />
      <br /><sub><b>Authentic Flavours</b></sub>
    </td>
  </tr>
</table>

---

## 🏗 Architecture & Graphs

### System Architecture

```mermaid
flowchart LR
    subgraph Client["Browser (React 19 + Tailwind v4)"]
        UI["TanStack Router Pages"]
        Cart["Cart & i18n State"]
    end

    subgraph Server["TanStack Start + Nitro (Node Runtime)"]
        SF["Server Functions (functions.ts)"]
        Auth["Session & RBAC (auth.server.ts)"]
        RL["Rate Limiter (rate-limit.server.ts)"]
        Menu["Menu & Orders (menu.server.ts / orders.server.ts)"]
        Res["Reservations (reservations.server.ts)"]
    end

    subgraph Data["Persistence Layer"]
        Atlas[("MongoDB Atlas\n(database.server.ts)")]
        Demo[("In-Memory Demo Store\n(demo.server.ts)")]
    end

    UI --> SF
    Cart --> SF
    SF --> Auth
    SF --> RL
    Auth --> Menu
    Auth --> Res
    Menu --> Atlas
    Res --> Atlas
    Menu -. "DEMO_MODE=true" .-> Demo
    Res -. "DEMO_MODE=true" .-> Demo
```

### Pickup Order & Kitchen Lifecycle

```mermaid
stateDiagram-v2
    [*] --> new : Guest places order (/bestellen)
    new --> accepted : Kitchen accepts (/kueche)
    accepted --> preparing : Kitchen starts cooking
    preparing --> ready : Dish ready for pickup
    ready --> completed : Manager/Owner hands over & collects payment (/betrieb)
    new --> cancelled : Manager/Owner cancels
    accepted --> cancelled : Manager/Owner cancels
    ready --> cancelled : Manager/Owner cancels
    completed --> [*]
    cancelled --> [*]
```

### Role-Based Access Control (RBAC)

```mermaid
flowchart TD
    Guest["Guest (Public / Logged-in)"] --> Pub["/ , /speisekarte , /ueber-uns , /kontakt"]
    Guest --> Order["/bestellen (Pickup Orders)"]
    Guest --> Book["/reservierung (Table Booking via /login)"]

    Kitchen["Kitchen Staff"] --> KBoard["/kueche (Kanban: new -> ready)"]
    Manager["Manager"] --> KBoard
    Manager --> Ops["/betrieb (Handover, Cancellations, Reservations)"]
    Owner["Owner"] --> KBoard
    Owner --> Ops
    Owner --> Admin["/inhaber (Revenue, Top Dishes, Staff Accounts)"]
```

---

## 🗺 Routes & Roles

Internal staff routes are intentionally omitted from public navigation. Every server function re-verifies session cookies and role permissions on the backend.

### Public & Guest Routes

| Route | Description |
| :--- | :--- |
| `/` | Home page with hero showcase, chef story, gallery & reviews |
| `/speisekarte` | Full bilingual menu with dish imagery & categories |
| `/bestellen` | Pickup ordering with server-verified pricing (10% pickup discount) |
| `/reservierung` | Table reservation with live capacity checks |
| `/ueber-uns` | About Surya, Chefköchin Sonia Sahani, & restaurant gallery |
| `/kontakt` | Location in Salzburg, opening hours, & contact details |
| `/login` | Guest & staff authentication |

### Internal Staff Routes

| Route | Allowed Roles | Capabilities |
| :--- | :--- | :--- |
| `/kueche` | `kitchen`, `manager`, `owner` | Live Kanban board (`new` → `accepted` → `preparing` → `ready`). Kitchen cannot complete or cancel orders. |
| `/betrieb` | `manager`, `owner` | Hand over ready orders (mark paid at pickup), cancel orders, and manage reservation statuses. |
| `/inhaber` | `owner` | Daily & monthly revenue, kitchen queue overview, best-selling dishes, and staff account creation. |

---

## 📁 Project Structure

```text
├── public/
│   └── menu-images/          # 111 optimized dish photos (dish-001.webp .. dish-111.webp)
├── scripts/
│   └── optimize-menu-images.mjs
├── src/
│   ├── assets/               # Hero photography, facility shots, logos, & official dish photos
│   ├── components/           # UI components, SiteHeader, SiteFooter, StaffAccess, & shadcn/ui
│   ├── data/                 # Static menu catalog, restaurant metadata, & gallery dishes
│   ├── i18n/                 # German (de) & English (en) translations and LanguageProvider
│   ├── lib/
│   │   └── backend/          # Server-only MongoDB, Auth, Orders, Reservations, & Demo store
│   └── routes/               # TanStack Router file-based routes
├── .env.example              # Environment variable template
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**

### 1. Clone & Install

```sh
git clone https://github.com/Shashank7982/SURYA-RESTRAUNT.git
cd SURYA-RESTRAUNT
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local`:

```sh
cp .env.example .env.local
```

#### Option A: Local Demo Mode (No Database Required)

Set `DEMO_MODE=true` in `.env.local` to run with disposable in-memory data:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Owner** | `owner@surya.test` | `SuryaOwner2026!` |
| **Manager** | `manager@surya.test` | `SuryaManager2026!` |
| **Kitchen** | `kitchen@surya.test` | `SuryaKitchen2026!` |

> **Note:** Demo mode is blocked in production builds and must be removed when MongoDB Atlas is configured.

#### Option B: MongoDB Atlas (Production)

1. Set `MONGODB_URI` and `MONGODB_DB_NAME` in `.env.local`.
2. Set a strong `AUTH_SESSION_SECRET` (32+ random characters).
3. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) to upsert the initial **owner** account on first connection.
4. Allow your server IP in MongoDB Atlas Network Access and deploy to a **Node-compatible runtime** (the native `mongodb` driver is not Edge-compatible).

### 3. Run Development Server

```sh
npm run dev
```

The app will be available at `http://localhost:8080/`.

---

## 🛠 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite + TanStack Start development server |
| `npm run build` | Build production bundle |
| `npm run build:dev` | Build bundle in development mode |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format codebase with Prettier |

---

## 📍 Restaurant Info

- **Name:** Surya Indisches Restaurant
- **Address:** Klessheimer Allee 78, 5020 Salzburg, Österreich
- **Hours:** Wednesday – Monday (`11:30 – 14:00` & `17:30 – 22:00`), Tuesday closed
- **Rating:** ⭐ **4.8 / 5.0** (250+ Google Reviews)
