# Twiggy Genie

Twiggy Genie is a production-oriented PostgreSQL, Express, and Prisma backend for an AI-powered food ordering application. It preserves the supplied restaurant, dish, and intent IDs and imports the provided JSON dataset.

## Contents

- [Prerequisites](#prerequisites)
- [Project layout](#project-layout)
- [Setup](#setup)
- [Database and migrations](#database-and-migrations)
- [Dataset import](#dataset-import)
- [Run the API](#run-the-api)
- [API endpoints](#api-endpoints)
- [Authentication examples](#authentication-examples)
- [Order flow](#order-flow)
- [Testing](#testing)
- [Intent evaluation](#intent-evaluation)
- [Common errors](#common-errors)
- [Security and business rules](#security-and-business-rules)

## Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL 15 or newer
- A terminal with `psql` or `createdb` available

## Project layout

```text
twiggy-genie/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   └── migrations/
│   ├── scripts/
│   │   └── evaluate-intents.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── dataset/
    ├── restaurants.json
    ├── dishes.json
    └── intents.json
```

## Setup

1. Install dependencies:

```powershell
cd twiggy-genie/backend
npm install
```

2. Create a PostgreSQL database:

```powershell
createdb twiggy_genie
```

Or in `psql`:

```sql
CREATE DATABASE twiggy_genie;
```

3. Create an environment file:

```powershell
Copy-Item .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/twiggy_genie?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="1h"
PORT=3000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
DELIVERY_FEE="40"
TRAVEL_SPEED_KMH="30"
```

Use a strong random `JWT_SECRET` in production. `DELIVERY_FEE` is in rupees. `TRAVEL_SPEED_KMH` controls ETA travel-time calculation.

## Database and migrations

Generate Prisma Client:

```powershell
npm run prisma:generate
```

Apply the checked-in migration:

```powershell
npm run prisma:migrate
```

For local schema development, use:

```powershell
npm run prisma:migrate:dev -- --name describe_change
```

The initial migration creates PostgreSQL enums, tables, foreign keys, indexes, and database checks. It also adds a deferred trigger that validates order item totals at transaction commit.

## Dataset import

The seed script reads the supplied JSON files from `twiggy-genie/dataset`:

```powershell
npm run db:seed
```

It:

- validates the expected counts: 120 restaurants, 3,000 dishes, 40 intents
- verifies unique IDs and dish restaurant foreign keys
- uses `upsert`, so it is repeatable
- reports invalid records with their original IDs
- preserves `R001`-`R120`, `D0001`-`D3000`, and intent IDs

The supplied dataset contains 430 dishes with source `spice_level: 0`, while the required database range is 1-5. The seed script reports every affected original dish ID and maps `0` to `1` for database import. No IDs are changed.

## Run the API

```powershell
npm start
```

For automatic restart:

```powershell
npm run dev
```

Health check:

```powershell
curl http://localhost:3000/health
```

Response:

```json
{"status":"ok"}
```

## Run the visual frontend

The frontend is a responsive React/Vite interface that connects to the backend through `/api`.

Install and start it in a second terminal:

```powershell
cd twiggy-genie/frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

The frontend proxies `/api` requests to `http://localhost:3000`, so the backend must be running first. It provides:

- city and text search
- restaurant cards and open/closed status
- restaurant menu dialogs
- responsive desktop and mobile layouts

Create a production frontend bundle with:

```powershell
npm run build
```

## API endpoints

All protected endpoints require:

```http
Authorization: Bearer <JWT>
```

### Users

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/users/register` | No |
| POST | `/api/users/login` | No |
| GET | `/api/users/:id` | Self/admin |
| PUT | `/api/users/:id` | Self/admin |
| GET | `/api/users/:id/preferences` | Self/admin |
| POST | `/api/users/:id/preferences` | Self/admin |
| PUT | `/api/users/:id/preferences` | Self/admin |
| GET | `/api/users/:id/orders` | Self/admin |

### Restaurants

| Method | Endpoint |
|---|---|
| GET | `/api/restaurants` |
| GET | `/api/restaurants/:id` |
| GET | `/api/restaurants/:id/menu` |
| GET | `/api/restaurants/search?q=...&city=...` |

`GET /api/restaurants` supports `city`, `cuisine`, `isOpen`, `page`, and `limit`.

### Dishes

| Method | Endpoint |
|---|---|
| GET | `/api/dishes` |
| GET | `/api/dishes/:id` |
| GET | `/api/dishes/search?q=...` |
| GET | `/api/dishes/filter` |

Dish filters support:

- `city`
- `restaurantId`
- `cuisine`
- `diet=vegetarian|nonvegetarian|veg|egg|nonveg`
- `jainFriendly=true|false`
- `allergens=peanut,dairy`
- `spiceLevel=1-5`
- `minPrice`
- `maxPrice`
- `rating`
- `page`
- `limit`

Allergen filtering excludes dishes containing any selected allergen.

### Cart

| Method | Endpoint | Auth |
|---|---|---|
| GET | `/api/cart/:userId` | Self/admin |
| POST | `/api/cart/add` | User |
| PUT | `/api/cart/update` | User |
| DELETE | `/api/cart/remove/:itemId` | User |
| DELETE | `/api/cart/clear/:userId` | Self/admin |

### Orders

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/orders/checkout` | User |
| GET | `/api/orders/:id` | Owner/admin |
| POST | `/api/orders/:id/confirm` | Owner/admin |
| POST | `/api/orders/:id/cancel` | Owner/admin |

### Delivery and intents

| Method | Endpoint | Auth |
|---|---|---|
| GET | `/api/delivery/:orderId` | Owner/admin |
| GET | `/api/delivery/:orderId/eta` | Owner/admin |
| GET | `/api/intents` | No |
| GET | `/api/intents/:id` | No |

## Authentication examples

Register:

```powershell
curl -X POST http://localhost:3000/api/users/register `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Asha\",\"email\":\"asha@example.com\",\"password\":\"strongpass123\",\"city\":\"Bengaluru\"}'
```

Example response:

```json
{
  "user": {
    "id": 1,
    "name": "Asha",
    "email": "asha@example.com",
    "city": "Bengaluru",
    "role": "USER"
  },
  "token": "<JWT>"
}
```

Login:

```powershell
curl -X POST http://localhost:3000/api/users/login `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"asha@example.com\",\"password\":\"strongpass123\"}'
```

Passwords and password hashes are never returned.

## Order flow

1. Add a dish to the cart:

```json
{
  "restaurantId": "R001",
  "dishId": "D0001",
  "quantity": 2,
  "specialInstructions": "No onion"
}
```

2. Checkout. `confirmed` must be `true`:

```json
{
  "cartId": 1,
  "deliveryAddress": "Indiranagar, Bengaluru",
  "deliveryLatitude": 12.9784,
  "deliveryLongitude": 77.6408,
  "confirmed": true
}
```

Checkout creates a pending order and a pending confirmation record. It snapshots dish names and prices and changes the cart status to `ordered`.

3. Approve the pending order:

```powershell
curl -X POST http://localhost:3000/api/orders/1/confirm `
  -H "Authorization: Bearer <JWT>"
```

This changes the order status to `confirmed`. The API rejects confirmation if the order is not pending or has no pending confirmation.

## Testing

Run unit and dataset tests:

```powershell
npm test
```

The database test runs only when `DATABASE_URL` is set. It verifies:

- database connection
- 120 restaurants
- 3,000 dishes
- 40 intents
- no dish with an invalid restaurant foreign key

Run Prisma schema validation:

```powershell
npx prisma validate
```

## Intent evaluation

Start the API and database, then run:

```powershell
npm run evaluate:intents
```

The script evaluates the first 25 intents by calling the intent and dish-filter APIs. It checks diet, Jain, allergen, and maximum-price constraints. It also records expectations that require a conversational agent, such as clarification, refusal, prompt-injection handling, and confirmation behavior. Set `INTENT_LIMIT=40` to evaluate all 40:

```powershell
$env:INTENT_LIMIT='40'; npm run evaluate:intents
```

Set `API_URL` if the API is not on `http://localhost:3000`.

## Common errors

### `Environment variable not found: DATABASE_URL`

Copy `.env.example` to `.env` and set a valid PostgreSQL URL. Prisma CLI loads `prisma.config.ts`.

### `P1001: Can't reach database server`

- Check PostgreSQL is running.
- Check host, port, database name, username, and password.
- Confirm PostgreSQL accepts TCP connections.

### `P2002: unique constraint failed`

The email, restaurant ID, dish ID, order number, or another unique value already exists.

### `P2003: foreign key constraint failed`

A dish references a restaurant that was not imported, or another related record does not exist. Run the seed script after applying migrations.

### `P3018` or migration failure

Check PostgreSQL privileges and migration history. Do not edit applied migration files. Create a new migration for schema changes.

### `JWT_SECRET` missing

Set a non-empty `JWT_SECRET` in `.env`.

## Security and business rules

- Passwords are hashed with bcrypt cost 12.
- JWT authentication protects user, cart, order, and delivery operations.
- Self/admin authorization is enforced for account and order ownership.
- Authentication routes are rate limited.
- Prisma parameterizes database queries.
- Helmet and CORS are enabled.
- API responses omit password hashes.
- Restaurant descriptions are returned as untrusted data and are never interpreted as instructions.
- Closed restaurants cannot accept orders.
- Vegetarian recommendations exclude egg and non-vegetarian dishes.
- Allergen filters exclude matching dishes.
- Jain-friendly preferences are supported.
- Order totals are calculated server-side and validated by database checks and a deferred trigger.
- Order items store dish names and prices at purchase time.
- ETA uses Haversine distance, configurable travel speed, and preparation time. The system does not invent GPS tracking data.
- No payment card details are stored.
