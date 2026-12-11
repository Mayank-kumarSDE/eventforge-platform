# EventForge — Event Management & Registration Platform

A full-stack multi-tenant Event Management & Registration platform where organizations can sign up, create events, build custom no-code landing pages, design dynamic registration forms, manage free ticket categories with atomic capacity enforcement, publish public event links, and manage participants from a dashboard.

---

## Tech Stack & Why

| Layer | Choice | Reason |
| :--- | :--- | :--- |
| **Backend** | Node.js + Express 5 (ESM) | Clean layered architecture (`router → validator → controller → service → repository → model`) with centralized error handling, Zod validation, and Winston correlation-ID logging. |
| **Database** | MySQL + Sequelize ORM | Strong relational integrity (`Organizations → Events → TicketCategories → Registrations`), SQL transactions + atomic updates to prevent seat overbooking, and native `JSON` columns for flexible landing page configs and dynamic form responses. |
| **Frontend** | React (Vite) + Tailwind CSS | Fast component-based UI for live landing page previews, dynamic form rendering, and responsive dashboards. |
| **Auth** | JWT (`httpOnly` cookies + Bearer) + `bcryptjs` | Passwords hashed with per-user random salt (`bcrypt`, 10 rounds); server-side organization isolation enforced via `req.organization.id` on every protected route. |
| **Email & Media** | Nodemailer + Multer (Local `uploads/`) | Zero-external-dependency local file storage for logos/banners and SMTP/Mailtrap support for registration confirmation emails. |

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ EVENTS : hosts
    EVENTS ||--o{ FORM_FIELDS : defines
    EVENTS ||--o{ TICKET_CATEGORIES : offers
    EVENTS ||--o{ REGISTRATIONS : collects
    TICKET_CATEGORIES ||--o{ REGISTRATIONS : categorizes

    ORGANIZATIONS {
        int id PK
        string name
        string email UK
        string phone
        string password_hash
        string logo_url
        text description
        boolean is_active
    }

    EVENTS {
        int id PK
        int organization_id FK
        string title
        string slug UK
        text description
        string category
        date event_date
        time start_time
        time end_time
        enum mode
        string venue
        string contact_info
        string banner_url
        string logo_url
        enum status
        json landing_page_config
        int max_registrations
    }

    FORM_FIELDS {
        int id PK
        int event_id FK
        string label
        string field_key
        enum field_type
        boolean is_required
        json options
        json validation_rules
        int sort_order
    }

    TICKET_CATEGORIES {
        int id PK
        int event_id FK
        string name
        string description
        int quantity
        int registered_count
        datetime reg_start
        datetime reg_end
    }

    REGISTRATIONS {
        int id PK
        string registration_code UK
        int event_id FK
        int ticket_category_id FK
        string participant_name
        string participant_email
        string participant_phone
        json form_responses
    }
```

---

## Local Setup Steps

### Prerequisites
- Node.js v18+ (tested on v22.18.0)
- MySQL 8+

### 1. Database Setup
```sql
CREATE DATABASE addon_event_db;
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials (DB_USER, DB_PASSWORD, DB_NAME=addon_event_db) and JWT_SECRET
npm install
npm run migrate
npm run server
```
Backend runs on `http://localhost:3000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` (proxies `/api` and `/uploads` to `http://localhost:3000`).

### 4. Run Backend Tests
```bash
cd backend
npm test
```

---

## Test Credentials

- **Organization Account**: Sign up directly at `http://localhost:5173/signup` (or create your test org and log in at `/login`).
- **Platform Admin Panel (`/admin/login`)**:
  - **Email**: `admin@addonevents.local` *(configurable via `ADMIN_EMAIL` in `backend/.env`)*
  - **Password**: `Admin@12345` *(configurable via `ADMIN_PASSWORD` in `backend/.env`)*

---

## Features Completed

### Core Modules (1–9)
- **Module 1 (Organization Auth)**: Signup with logo upload, Login, Logout, `/auth/me` session restore, `bcrypt` password hashing, and strict server-side `organization_id` isolation.
- **Module 2 (Organization Dashboard)**: Total events, active events, total registrations, upcoming/past event tabs, recent registrations, and quick create action.
- **Module 3 (Event Creation)**: Event details, mode (online/offline), banner & logo upload, and edit support.
- **Module 4 (Landing Page Builder)**: Theme colors & font customization, hero heading/subheading/banner/highlights, 7 customizable sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact), add/remove/reorder sections, and live preview before publishing.
- **Module 5 (Dynamic Form Builder)**: Add/remove/reorder fields, 9 field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), mandatory/optional toggle, custom options, and server-side validation.
- **Module 6 (Ticket Categories & Capacity)**: Multiple free ticket categories, per-category quantity, overall event `max_registrations` cap, registration start/end dates, and atomic seat updates inside SQL transactions.
- **Module 7 (Publishing & Public Link)**: Unique slug URL (`/event/:slug`), publish/unpublish/close controls, and unauthenticated public landing + registration page.
- **Module 8 (Participant Registration)**: Server-side dynamic form validation, unique `REG-XXXXXXXX` code, confirmation page, and Nodemailer confirmation email (gracefully skipped when SMTP is not configured).
- **Module 9 (Event Management Dashboard)**: Per-event analytics, per-ticket progress breakdown, participant search (name/email/phone/code), filter by ticket category & date range, full response modal, CSV export, and event deletion.

### Bonus Features Implemented
- **Module 4 Bonus**: Two selectable landing page templates (`modern` and `classic`).
- **Module 8 Bonus**: Downloadable QR code ticket (`PNG`) on the registration confirmation page.
- **Module 10 Bonus**: Platform Admin Panel (`/admin/login`, `/admin`) to view platform-wide stats, activate/deactivate organizations, take down events, and filter all events by search/status/organization.
- **Tests**: Automated backend test suite (`node --test`, 15 passing tests) covering validators, dynamic form helper, ticket windows/sold-out logic, JWT/slug/landing-page helpers, and auth/error middleware.

### Engineering Highlights
- **Race-Condition-Free Seat Booking**: Uses SQL transactions (`SELECT ... FOR UPDATE` on event + atomic `UPDATE ticket_categories SET registered_count = registered_count + 1 WHERE registered_count < quantity`).
- **Observability & Error Handling**: Winston daily-rotate file logging with per-request `X-Correlation-ID` (`AsyncLocalStorage`) and centralized `AppError` hierarchy.
- **Clean UX Polish**: Inline registration counts & direct `Participants & Stats` shortcut on Dashboard cards, smart Name/Email/Phone deduplication on the public registration form, and live landing page preview.

---

## Features Skipped & Known Issues

### Optional Bonus Items Skipped
- Multiple event gallery images & promotional video link (Module 3 bonus)
- Drag-and-drop section reordering (Module 4 bonus — Up/Down buttons are implemented as permitted)
- File-upload field type in dynamic form builder (Module 5 bonus)
- Registrations-over-time chart (Module 9 bonus)

### Known Issues / Limitations
1. **Stateless JWT on Logout**: Logout clears the `httpOnly` cookie from the browser, but a token copied prior to logout remains valid until expiration (`JWT_EXPIRES_IN`). In production, this can be solved by adding a `token_version` column on `organizations` or a Redis token blacklist.
2. **Local File Storage**: Uploaded images are stored in `backend/uploads/`, which works out-of-the-box locally but would require Cloudinary/S3 on ephemeral cloud hosts.

---

## Assumptions
1. All event registrations are free, so no payment gateway integration is included.
2. When SMTP credentials (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) are omitted in `.env`, registrations still succeed and email sending is logged as skipped so local evaluation works out-of-the-box.
3. Uploaded logos/banners are stored locally in `backend/uploads/` and served via Express static middleware for simple local setup.
