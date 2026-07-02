# Nexus CRM

Enterprise CRM & Document Management System — a customer-centric platform unifying customers, leads, contracts, documents, correspondence, tasks, and calendars into a single workspace.

## Features

- **Dashboard** — KPIs, sales pipeline funnel, contract value trend, tasks, meetings, recent activity
- **CRM** — Customers (360° profile with 10 tabs: Info, Contacts, Activities, Meetings, Tasks, Documents, Contracts, Invoices, Notes, Timeline), Contacts, Leads (drag-and-drop Kanban pipeline), Sales performance
- **Documents** — Upload, automatic OCR text extraction (Tesseract.js), versioning, approval workflow, archive
- **Contracts** — Full lifecycle workflow (Draft → Legal Review → Management Approval → Signature → Active → Renewal → Expired → Archived) with electronic signature capture
- **Correspondence** — Incoming/outgoing tracking with department assignment and status workflow
- **Tasks** — Kanban board with priority, assignment, and star-rating evaluation
- **Calendar** — Monthly meeting scheduler
- **Reports** — Sales, customers, documents, contracts, employees, departments, activities, tasks
- **Administration** — User, role, and department management (RBAC with 8 roles)
- **Messaging** — Real-time internal messaging between team members
- **Theming** — Full light/dark mode
- **Internationalization** — English / Arabic with RTL layout support

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions, Turbopack)
- [TypeScript](https://www.typescriptlang.org)
- [Prisma](https://www.prisma.io) + SQLite
- [Tailwind CSS v4](https://tailwindcss.com)
- [Tesseract.js](https://tesseract.projectnaptha.com) for OCR
- [Recharts](https://recharts.org) for data visualization

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and adjust as needed:

```bash
cp .env.example .env
```

### 3. Set up the database

```bash
npx prisma db push
npm run seed
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

All seeded accounts use the password `password123`:

| Role | Email |
|---|---|
| Super Admin | admin@nexuscrm.com |
| General Manager | gm@nexuscrm.com |
| Sales Manager | sales.manager@nexuscrm.com |
| Sales Employee | sara@nexuscrm.com |
| Legal | legal@nexuscrm.com |
| Archive Officer | archive@nexuscrm.com |
| Viewer | viewer@nexuscrm.com |

## Project Structure

```
prisma/           Prisma schema and seed script
src/app/          Next.js App Router pages, layouts, and API routes
src/components/   Shared UI components (layout, ui kit, dashboard, crm, contracts, reports)
src/lib/          Auth, i18n, theme, storage, OCR, and utility helpers
uploads/          User-uploaded documents (gitignored, created at runtime)
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed the database with demo data |
