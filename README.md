# EventForge — Event Management & Registration Platform

A full-stack, multi-tenant **Event Management & Registration** platform where organizations sign up, create events, design custom no-code landing pages, build dynamic registration forms, manage free ticket categories with strict capacity limits, publish public event links, and manage participants from a dashboard.

**Demo Video**: [Watch Full Walkthrough (Google Drive)](https://drive.google.com/file/d/1jhTmy8cqGrJNmp_S2Pjltji0A8aRr-vS/view?usp=sharing)

---

## Project Purpose & Problem It Solves

### The Problem
When a college club, community, or company organizes a free event (hackathon, workshop, meetup, or conference), they usually have to stitch together multiple disconnected tools:
- A website builder just to publish an event landing page
- Google Forms to collect participant information
- Spreadsheets to manually track seat limits (leading to overbooking)
- Manual emails for registration confirmations

### The Solution (EventForge)
**EventForge** unifies the entire event lifecycle into one platform:
- **For Organizations**: Register once, create unlimited events, customize each event's landing page without writing code, define custom registration fields, configure free ticket passes with automatic seat caps, publish a unique link, and export participant data to CSV.
- **For Visitors / Participants**: Open any published event link without logging in, inspect live remaining seats, register via the event's custom form, and immediately receive a confirmation screen, downloadable QR ticket, and confirmation email.

---

## Tech Stack & Design Choices

| Layer | Choice | Why We Chose It (Trade-offs) |
| :--- | :--- | :--- |
| **Backend** | Node.js + Express 5 (ESM) | Clean layered architecture (`router → validator → controller → service → repository → model`) with Zod request validation, centralized `AppError` handling, and Winston logging with `X-Correlation-ID` tracing. |
| **Database** | MySQL + Sequelize ORM | Strong relational integrity (`Organizations → Events → TicketCategories → Registrations`), SQL transactions + atomic `UPDATE` to prevent seat overbooking, and native `JSON` columns for flexible landing page configs and dynamic form responses. |
| **Frontend** | React (Vite) + Tailwind CSS | Fast SPA experience for live landing page previews, dynamic form rendering, and responsive dashboards. |
| **Authentication** | JWT (`httpOnly` cookies + Bearer) + `bcryptjs` | Passwords hashed with per-user random salt (`bcrypt`, 10 rounds). `httpOnly` cookies protect tokens from XSS; server-side `organization_id` isolation is enforced on every protected route via `req.organization.id`. |
| **Email & Storage** | Nodemailer + Multer (Local `uploads/`) | Zero-external-dependency local file storage for logos/banners so reviewers can run locally without cloud keys; Nodemailer gracefully skips sending when SMTP credentials are omitted. |

---

## Architecture & Design Trade-offs

### 1. MySQL + Sequelize + `JSON` Columns *(vs. MongoDB)*
- **Alternative Considered**: NoSQL document database (MongoDB)
- **Why We Chose This**: Strict relational foreign keys (`Organizations → Events → Tickets → Registrations`) and SQL transactions (`FOR UPDATE` + atomic `UPDATE`) prevent seat overbooking cleanly.
- **Trade-off**: Slightly more schema setup upfront via migrations, balanced by using native `JSON` columns for flexible `landing_page_config` and `form_responses`.

### 2. `landing_page_config` as a `JSON` Column *(vs. Separate `landing_sections` Table)*
- **Alternative Considered**: Normalized `landing_sections` table with multiple child tables
- **Why We Chose This**: Each event has a 1-to-1 landing page, so storing `template`, `theme`, `hero`, and `sections` together avoids extra joins and makes reordering/adding/removing sections a single atomic update.
- **Trade-off**: Less suited for cross-event SQL queries on individual speakers or sponsors.

### 3. Local File Storage via Multer *(vs. Cloudinary / AWS S3)*
- **Alternative Considered**: Cloud object storage (S3 / Cloudinary)
- **Why We Chose This**: Zero external API keys required—reviewers can clone and run the project locally out-of-the-box.
- **Trade-off**: Ephemeral disks on PaaS hosts lose local files on redeploy; in production, `upload.middleware.js` can be swapped to S3/Cloudinary.

### 4. `httpOnly` Cookie JWT *(vs. `localStorage` JWT)*
- **Alternative Considered**: Storing JWT in browser `localStorage`
- **Why We Chose This**: Protects tokens from XSS attacks (`document.cookie` cannot read `httpOnly` cookies).
- **Trade-off**: Requires `GET /api/v1/auth/me` on mount to restore session state and matching cookie flags on `res.clearCookie()`.

### 5. Graceful Nodemailer Fallback *(vs. Blocking Registration on SMTP Failure)*
- **Alternative Considered**: Failing the registration request if email sending fails
- **Why We Chose This**: Keeps local testing working even without SMTP credentials and prevents transient email outages from blocking attendees.
- **Trade-off**: In production, email delivery should be offloaded to a background job queue (e.g., BullMQ + Redis) with retries.

### 6. Client-Side QR Generation (`qrcode`) *(vs. Server-Stored QR Images)*
- **Alternative Considered**: Generating and saving QR PNGs on the backend
- **Why We Chose This**: Instant PNG ticket download on the confirmation screen with zero extra server disk I/O.
- **Trade-off**: QR code is generated on the client after confirmation rather than embedded as a file attachment in the email.

---

## Database Schema & ER Diagram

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

### Tables Breakdown
1. **`organizations`**: Stores organizer accounts (`name`, `email`, `phone`, `password_hash`, `logo_url`, `description`, `is_active`).
2. **`events`**: Stores event metadata (`organization_id` FK, `slug`, `status`, `event_date`, `mode`, `venue`, `banner_url`, `logo_url`, `max_registrations`) and `landing_page_config` (`JSON`) for the no-code landing page builder.
3. **`form_fields`**: Stores custom registration questions per event (`label`, `field_key`, `field_type`, `is_required`, `options` JSON, `validation_rules` JSON, `sort_order`).
4. **`ticket_categories`**: Stores free pass types per event (`name`, `quantity`, `registered_count`, `reg_start`, `reg_end`).
5. **`registrations`**: Stores participant bookings (`registration_code`, `event_id` FK, `ticket_category_id` FK, `participant_name/email/phone`, and `form_responses` JSON).

---

## How Each Module Works

### 1. Organization Registration & Authentication (`/api/v1/auth`)
- **Signup (`POST /signup`)**: Uploads optional logo via `multer`, validates input with Zod, hashes password with `bcrypt` (10 rounds, embedded random salt), saves organization, and sets an `httpOnly` JWT cookie (`token`).
- **Login (`POST /login`)**: Verifies email, checks `is_active`, compares password via `bcrypt.compare`, and sets JWT cookie.
- **Session Restore (`GET /me`)**: Protected by `authenticateOrganization` middleware; restores logged-in organization state on page refresh.
- **Logout (`POST /logout`)**: Clears the `token` cookie.
- **Server-Side Isolation**: Protected routes always scope queries using `req.organization.id` from the verified JWT—never from client-supplied IDs.

### 2. Organization Dashboard (`/api/v1/dashboard`)
- `GET /dashboard` returns `totalEvents`, `activeEvents` (`published`), `totalRegistrations` (joined across all org events), `upcomingEvents` (`event_date >= TODAY`), `pastEvents` (`event_date < TODAY`), and `recentRegistrations`.
- Each event card displays inline registration counts (`registered / capacity`) and a direct **Participants & Stats** shortcut.

### 3. Event Creation (`/api/v1/events`)
- `POST /events` creates an event in `draft` status with a unique URL-safe `slug` (e.g., `techfest-2026-a1b2c3`), plus uploaded `banner` and `logo` images.
- `GET /events`, `GET /events/:id`, `PATCH /events/:id` allow viewing and editing basic details with strict organization ownership checks.

### 4. Landing Page Builder (`/api/v1/events/:id/landing-page`)
- `GET /landing-page` returns saved `landing_page_config` or generates a pre-filled default config from the event's basic details.
- `PUT /landing-page` saves the selected template (`modern` or `classic`), theme (`primaryColor`, `backgroundColor`, `textColor`, `fontFamily`), hero (`heading`, `subheading`, `bannerUrl`, `highlights`), and ordered `sections` (`about`, `schedule`, `speakers`, `sponsors`, `venue`, `faqs`, `contact`).
- `POST /landing-page/media` uploads custom section/hero images to `uploads/landing/`.
- Live preview renders directly from React state using the shared `LandingPageRenderer` component before publishing.

### 5. Dynamic Registration Form Builder (`/api/v1/events/:id/form-fields`)
- `GET /form-fields` & `PUT /form-fields` manage custom fields inside a SQL transaction.
- Supports 9 field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), mandatory/optional toggles, custom options, and validation rules (`minLength`, `maxLength`, `min`, `max`).
- On the public page, if the organizer includes Name/Email/Phone fields in the dynamic form, duplicate hardcoded inputs are automatically hidden.

### 6. Ticket Categories & Capacity (`/api/v1/events/:id/tickets`)
- Manage multiple free ticket categories (`POST`, `PATCH`, `DELETE`) and overall event `max_registrations` (`PATCH /capacity`).
- Prevents shrinking `quantity` below `registered_count` or deleting categories with existing bookings.

### 7. Publishing & Public Link (`/api/v1/public/events/:slug`)
- `PATCH /events/:id/status` transitions events between `draft`, `published`, `closed`, and `cancelled` (requires at least 1 ticket category to publish).
- `GET /public/events/:slug` serves the full landing page, form fields, and live `remaining_seats` without authentication.

### 8. Participant Registration (`/api/v1/public/events/:slug/register`)
- Validates submitted answers server-side against `form_fields`.
- Inside a **SQL transaction**:
  1. Locks the event row (`FOR UPDATE`) and checks `max_registrations`.
  2. Verifies ticket registration window (`reg_start` / `reg_end`).
  3. Atomically increments `registered_count` (`WHERE id = :ticketId AND registered_count < quantity`) to prevent race-condition overbooking.
  4. Generates a unique `REG-XXXXXXXX` code and inserts the registration.
- Sends a confirmation email via Nodemailer and displays a confirmation screen with a **downloadable QR Code ticket (PNG)**.

### 9. Event Management Dashboard (`/api/v1/events/:id/analytics` & `/registrations`)
- View per-event totals and per-ticket progress bars.
- Search participants by name, email, phone, or registration code; filter by ticket category and date range; inspect full form responses in a modal; export filtered participants to **CSV**; or delete the event.

### 10. Platform Admin Panel (Bonus — `/admin/login`, `/admin`)
- Separate admin authentication (`POST /api/v1/admin/login`, `admin_token` cookie, `role: 'admin'`).
- View platform-wide stats, activate/deactivate organizations, take down events (`cancelled`), and filter all events by search, status, or organization.

---

## Local Setup Steps

### Prerequisites
- Node.js v18+ (tested on v22.18.0)
- MySQL 8+

### 1. Create Database
```sql
CREATE DATABASE addon_event_db;
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Update .env with your MySQL credentials (DB_USER, DB_PASSWORD, DB_NAME=addon_event_db) and JWT_SECRET
npm install
npm run migrate
npm run seed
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
Runs 15 automated tests (`node:test`) covering Zod validators, dynamic form validation, ticket windows/sold-out logic, JWT/slug/landing-page helpers, and auth/error middleware.

---

## Test Credentials

- **Organization Account (`/login`)** *(created by `npm run seed`, or register a new org at `/signup`)*:
  - **Email**: `demo@addonevents.local`
  - **Password**: `Demo@12345`
- **Platform Admin Panel (`/admin/login`)**:
  - **Email**: `admin@addonevents.local` *(configurable via `ADMIN_EMAIL` in `backend/.env`)*
  - **Password**: `Admin@12345` *(configurable via `ADMIN_PASSWORD` in `backend/.env`)*

---

## Features Completed, Skipped & Known Issues

### Completed
- **Core Modules 1–9 & UI/UX (Module 11)**: 100% implemented end-to-end.
- **Bonus Features**: 2 landing page templates (`modern` & `classic`), downloadable QR code ticket (`PNG`), Platform Admin Panel with event filters, and 15 automated backend tests.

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
