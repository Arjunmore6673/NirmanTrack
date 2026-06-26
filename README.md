# NirmanTrack

Mobile-first SaaS platform for construction project reporting and infrastructure progress management, focused on Indian government and contractor workflows.

## Features

- **Project Management** — Create projects (Road, Bridge, Pipeline, Building, Drainage, Smart City), assign engineers, track timelines
- **Daily Site Reporting** — Mobile-optimized forms with work categories, progress %, weather, delays, and notes
- **GPS Verification** — Geo-tagged submissions with on-site radius validation to prevent fake reporting
- **Live Camera Capture** — Rejects old gallery uploads; compresses photos for low bandwidth
- **Material Tracking** — Cement, steel, sand, gravel, concrete, pipes, fuel, machinery with balance alerts
- **Photo Documentation** — Geo-tagged site gallery with daily progress timeline
- **PDF Reports** — Auto-generate daily site reports for export
- **Supervisor Dashboard** — Charts, project progress, engineer productivity, pending approvals
- **Approval Workflow** — Supervisors approve/reject reports with notifications
- **Offline Mode** — IndexedDB storage with auto-sync when online
- **Multi-language** — English, Hindi (हिंदी), Marathi (मराठी) with voice input support
- **Role-based Access** — Admin, Site Engineer, Supervisor, Contractor, Project Manager, Municipal Officer

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS 4
- Prisma + SQLite (swap to PostgreSQL for production)
- NextAuth.js v5
- Dexie.js (offline storage)
- Recharts (dashboard analytics)
- jsPDF (report generation)

## Quick Start

```bash
# Install dependencies
npm install

# Setup database and seed demo data
npm run db:setup

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nirmantrack.in | admin123 |
| Site Engineer | engineer@nirmantrack.in | engineer123 |
| Supervisor | supervisor@nirmantrack.in | supervisor123 |
| Contractor | contractor@nirmantrack.in | contractor123 |

## SaaS Pricing Tiers

| Tier | Price/month | Projects | Users |
|------|-------------|----------|-------|
| Small Contractor | ₹2,000 | 3 | 5 |
| Medium Infra | ₹15,000 | 15 | 25 |
| Government Dept | ₹50,000 | 50 | 100 |
| Enterprise | ₹1,00,000 | 999 | 500 |

## Environment Variables

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

## Production Notes

- Replace SQLite with PostgreSQL for production
- Configure S3/Cloudinary for photo storage (currently base64 for demo)
- Add WhatsApp Business API and SMTP for notifications
- Deploy as PWA for mobile field usage
- Set strong `AUTH_SECRET` in production
