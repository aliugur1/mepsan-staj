# MEPSAN

[Türkçe](README.md) | **English**

A management panel for fuel stations: tracks pumps, customers and sales.

[![MEPSAN demo video](docs/tanitim.gif)](docs/mepsan-tanitim.mp4)

Click the image to watch the full video: [mepsan-tanitim.mp4](docs/mepsan-tanitim.mp4) (39 seconds, in Turkish).

## About the project

I built this panel during my one-month internship at Mepsan. It was assigned to me as my internship project: managing a fuel station's pumps, customers and sales from a single screen.

By the end of the month it had become a working application, from the database to the interface. It includes role-based access, sales and revenue charts, fault and maintenance tracking, and an interface in Turkish and English.

> **Note:** This is an internship project. It is not an official Mepsan product and the company does not use it.

## Screenshots

The interface is available in Turkish and English. The customers and sales shown are sample data.

| | |
| --- | --- |
| **Dashboard**<br>![Dashboard](docs/ekran/en/panel.webp) | **Fuel and pump status distribution**<br>![Fuel and pump status distribution](docs/ekran/en/panel-grafikler.webp) |
| **Pumps**<br>![Pumps](docs/ekran/en/pompalar.webp) | **Pump details**<br>![Pump details](docs/ekran/en/pompa-detay.webp) |
| **Adding a sale**<br>![Adding a sale](docs/ekran/en/satis-ekle.webp) | **Faulty pump**<br>![Faulty pump](docs/ekran/en/arizali-pompa.webp) |
| **Customers**<br>![Customers](docs/ekran/en/musteriler.webp) | **Customer details**<br>![Customer details](docs/ekran/en/musteri-detay.webp) |

<details>
<summary>More screens</summary>

| | |
| --- | --- |
| **Log in**<br>![Log in](docs/ekran/en/giris.webp) | **Sign up**<br>![Sign up](docs/ekran/en/kayit.webp) |
| **Recent sales**<br>![Recent sales](docs/ekran/en/panel-son-satislar.webp) | **New customer**<br>![New customer](docs/ekran/en/yeni-musteri.webp) |
| **Update customer**<br>![Update customer](docs/ekran/en/musteri-guncelle.webp) | **Profile**<br>![Profile](docs/ekran/en/profil.webp) |
| **Change password**<br>![Change password](docs/ekran/en/sifre.webp) | |

<img src="docs/ekran/en/mobil-panel.webp" width="280" alt="Dashboard on a phone">

</details>

## Project structure

| Folder | Contents |
| --- | --- |
| `backend/` | Express 5 + Prisma 7 + PostgreSQL API |
| `frontend/` | React 19 + Vite interface |
| `docs/` | Demo video and screenshots |
| `arsiv/mongodb-backend/` | Old Express + MongoDB skeleton, not used by the app |

## Requirements

- Node.js 22.12 or later
- PostgreSQL 16 (with Docker or installed on your machine)

## Setup

### 1. Database

With Docker:

```bash
cd backend
docker compose up -d postgres
```

This starts PostgreSQL on port `51214`. Skip this step if you use your own PostgreSQL installation.

### 2. Backend

```bash
cd backend
npm ci
cp .env.example .env
```

Edit `backend/.env`:

- `DATABASE_URL`: if you use Docker, set the port to `51214`:
  `postgresql://postgres:postgres@localhost:51214/mepsan?schema=public`
- `JWT_SECRET`: set a random value. To generate one:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Then create the tables, load the sample data and start the server:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

The API runs at `http://localhost:3000`. Run `db seed` once, on an empty database; it adds 20 pumps and a demo admin:

- Email: `admin@mepsan-demo.com`
- Password: `Admin123!`

This account is for local development only. Do not run the seed in production.

### 3. Frontend

In a new terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

The interface opens at `http://localhost:5173`. It starts in Turkish; the **TR** button at the bottom of the sidebar switches it to English.

## Environment variables

| File | Variable | Description |
| --- | --- | --- |
| `backend/.env` | `PORT` | API port (default 3000) |
| `backend/.env` | `DATABASE_URL` | PostgreSQL connection string (required) |
| `backend/.env` | `JWT_SECRET` | Token signing key (required) |
| `backend/.env` | `JWT_EXPIRES_IN` | Token lifetime (default 8h) |
| `backend/.env` | `BCRYPT_SALT_ROUNDS` | Password hashing cost (default 10) |
| `backend/.env` | `LOGIN_RATE_LIMIT_MAX`, `LOGIN_RATE_LIMIT_WINDOW_MIN` | Login attempt limit (default 5 per 15 minutes) |
| `backend/.env` | `CORS_ORIGIN` | Allowed origins, comma-separated (all if empty) |
| `frontend/.env` | `VITE_API_URL` | Backend address (required) |

`.env` files are not committed.

## Roles

Accounts created on the sign-up screen have the `USER` role and can only view data. Adding sales, adding, updating or deleting customers and changing a pump's status require the `ADMIN` role.

## Adding a sale

Use the **Add sale** button on the pump details screen, or `POST /api/sales`:

```json
{ "pumpId": "...", "liter": 25.5, "paymentType": "CASH", "customerId": "...", "plateNumber": "68AA123" }
```

`customerId` and `plateNumber` are optional. Payment types: `CASH`, `CREDIT_CARD`, `ON_ACCOUNT`, `FLEET_CARD`. The fuel type, unit price and total are taken from the pump, which must be active.

## History

This repository was created by merging `backend-postresql` (`ugur-user` branch), `stajyer-fronted` (`ugur-format2` branch) and `mepsan-backend` (`ugur-backend` branch) with `git subtree`, keeping their commit history.
