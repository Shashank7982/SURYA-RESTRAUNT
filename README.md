# Restaurant Workflow Management System 

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4e5a7d45-c3b1-4ee1-b529-5641a45bb33f).

## MongoDB Atlas backend

The app now includes a server-side MongoDB Atlas backend for public reservations, menu/content data, native pickup orders, and staff workspaces. Guest booking checks availability and protects capacity before a reservation is created. Guest orders are priced from the database on the server, so a browser cannot change a dish price.

1. Copy `.env.example` to `.env.local`.
2. Add the Atlas connection string as `MONGODB_URI`, choose `MONGODB_DB_NAME`, and set a long `AUTH_SESSION_SECRET`.
3. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to create the initial **owner** account on the first Atlas connection. Use a unique password with at least 12 characters.
4. In Atlas, allow the production server IP address in Network Access and create a database user with read/write access only to this application's database.
5. Deploy to a Node-compatible runtime. The native MongoDB driver cannot connect from an Edge-only deployment.

On the first connection, the app creates indexes, booking settings, and imports the existing static menu into MongoDB. Existing public menu UI stays available if no database is configured.

### Roles and routes

Internal routes are intentionally not linked from the public navigation. Each server function enforces the role again, so knowing a URL alone never grants access.

| Route        | Audience                | Capabilities                                                                                                 |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `/bestellen` | Guest                   | Create a pickup order; payment is collected at pickup.                                                       |
| `/kueche`    | Kitchen, manager, owner | Live Kanban board: new → accepted → preparing → ready. Kitchen users cannot complete or cancel orders.       |
| `/betrieb`   | Manager, owner          | Hand over ready orders, handle cancellations, and manage reservation statuses.                               |
| `/inhaber`   | Owner only              | Today's and month's completed-order revenue, kitchen queue, best-selling dishes, and staff-account creation. |

The owner creates kitchen, manager, and editor accounts from `/inhaber`. Guests create or use an account at `/login` before making a reservation. Sales represent completed, paid-at-pickup orders; this release does not process online card payments. The booking and order rate limits are in-memory protections for a single Node process—configure matching CDN/load-balancer limits for multi-instance production deployments.

### Local demo accounts (no Atlas required)

`DEMO_MODE=true` in `.env.local` starts the development server with disposable in-memory data. Demo mode cannot run in production. It is already enabled locally for testing and must be removed when Atlas is configured.

| Role    | Email                | Password            |
| ------- | -------------------- | ------------------- |
| Owner   | `owner@surya.test`   | `SuryaOwner2026!`   |
| Manager | `manager@surya.test` | `SuryaManager2026!` |
| Kitchen | `kitchen@surya.test` | `SuryaKitchen2026!` |

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
