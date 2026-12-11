# 🎓 Tuition Payment Bot + Admin Dashboard

A complete payment system for an educational center in Uzbekistan:

- **Telegram bot**: students identify themselves by phone number, see their courses and pay tuition with Telegram Payments (Payme / Click).
- **Admin dashboard**: a Next.js web panel where staff manage students, groups and payments, track debtors and see revenue charts.

Both apps share one PostgreSQL database through Prisma.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Telegraf](https://img.shields.io/badge/Telegraf-26A5E4?logo=telegram&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

## ✨ Features

### Telegram bot
- 📱 Phone-based student identification
- 📚 View enrolled courses, teachers and schedules
- 💳 Pay tuition via Telegram Payments (Payme / Click)
- 🧾 Automatic digital receipts
- 🔔 Real-time payment notifications to the admin
- 📊 Daily and monthly revenue reports for the director

### Admin dashboard
- 📈 Overview: monthly revenue, total debt, active groups, student count, revenue chart
- 👥 Students: search, filter, create and edit student records
- 📚 Courses and groups management
- 💳 Payment history
- 🔴 Top-debtor list
- 🔒 Secure admin login (hashed passwords, signed sessions)
- 🌗 Light / dark theme, global search
- 📥 Student data import from Excel

## 🧰 Tech stack

| Part | Tools |
|------|-------|
| Bot | Node.js, TypeScript, Telegraf, Telegram Payments API |
| Dashboard | Next.js 16 (App Router, Server Actions), React 19, Tailwind CSS 4, shadcn/ui, Recharts |
| Database | PostgreSQL, Prisma ORM |
| Data import | SheetJS (xlsx) |

## 📁 Project structure

```
payment_bot-AdminDashboard/
├── src/                       # Telegram bot
│   ├── bot/
│   │   ├── handlers/          # start, payment, report handlers
│   │   ├── keyboards/
│   │   └── middlewares/       # session management
│   ├── services/              # payment, student, notification logic
│   ├── repositories/          # database access
│   └── config/
├── prisma/                    # schema, seed, Excel import
├── admin-dashboard/           # Next.js admin panel
│   ├── src/app/(dashboard)/   # overview, students, courses, payments, profile
│   ├── src/app/login/
│   └── prisma/
└── .env.example
```

## 🚀 Getting started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Telegram bot token from [@BotFather](https://t.me/BotFather)
- Payment provider token (@BotFather → Payments → Payme / Click)

### 1. Telegram bot

```bash
npm install
cp .env.example .env          # fill in your values
npx prisma generate
npx prisma db push
npm run db:seed               # sample data (or: npm run db:seed:excel)
npm run dev
```

Production:

```bash
npm run build
npm start
```

| Variable | Description |
|----------|-------------|
| `BOT_TOKEN` | Telegram Bot API token |
| `PROVIDER_TOKEN` | Payment provider token (Payme/Click) |
| `DATABASE_URL` | PostgreSQL connection string |
| `ADMIN_CHAT_ID` | Admin's Telegram chat ID |
| `DIRECTOR_CHAT_ID` | Director's chat ID (optional) |

### 2. Admin dashboard

```bash
cd admin-dashboard
npm install
cp .env.example .env          # DATABASE_URL, SESSION_SECRET, ADMIN_PHONE, ADMIN_PASSWORD
npx prisma generate
npx prisma db seed            # creates the first admin account
npm run dev                   # http://localhost:3000
```

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Same PostgreSQL database as the bot |
| `SESSION_SECRET` | Random string (32+ characters) used to sign session cookies |
| `ADMIN_PHONE` / `ADMIN_PASSWORD` | First admin account created by the seed |

### 🔒 Security

- Admin passwords are hashed with **scrypt** (Node.js `crypto`); old plain-text passwords are re-hashed automatically on the next login.
- Sessions are **HMAC-signed**, HTTP-only cookies with a 7-day expiry, verified in the Next.js proxy.
- Every server action checks the session again before touching the database.
- No credentials are stored in the repository: everything comes from `.env`.

## 🤖 Bot commands

| Command | Access | Description |
|---------|--------|-------------|
| `/start` | Everyone | Start bot and register |
| `/help` | Everyone | Show help |
| `/report` | Admin | Daily payment report |
| `/monthly` | Admin | Monthly statistics |
| `/send_report` | Admin | Send report to the director |

## 🧪 Testing payments

1. In @BotFather: `/mybots` → your bot → Payments → choose a **test** provider
2. Put the test provider token in `.env`
3. Pay with test card `4242 4242 4242 4242`, any future expiry date, any CVC

## 👤 Author

**Farruxjon Yusupjanov**, full-stack developer · [GitHub](https://github.com/Farruxjon-CODER)

## License

MIT
