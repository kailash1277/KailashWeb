# OORUM BLOOD

> **Every Drop. One Community. One Life.**
> AI-Powered Blood Donation & Blood Request Coordination Platform

---

## 1. Project Overview
**OORUM BLOOD** is a community-oriented healthcare coordination platform connecting voluntary blood donors and authorized healthcare facilities through transparent, deterministic AI-assisted matching.

The platform provides dual distinct portals for donors and hospitals, complete privacy-preserving contact workflows, real-time in-app notifications, and administrative oversight.

---

## 2. Key Features

- **Voluntary Donor Workflow**:
  - Registration with ABO/Rh factor and voluntary consent
  - Real-time **Availability Status Toggle** (Available / Unavailable)
  - Blood request browse & search with theoretical compatibility filters
  - One-click response system (*I'm Interested* / *Decline*)
  - 2-Step privacy contact authorization (phone numbers masked until donor approves)
  - Donation history logs and community participation score
- **Healthcare Facility Portal**:
  - Verified hospital and clinic registration (Initial state: `VERIFICATION PENDING`)
  - Create standardized blood requests (`CRITICAL`, `HIGH`, `NORMAL`)
  - Live coordination status timeline (`OPEN` → `MATCHING` → `RESPONSES_RECEIVED` → `COORDINATING` → `FULFILLED`)
  - AI match exploration with factor explanations
- **AI Matching & Coordination Engine**:
  - Deterministic multi-factor scoring (0-100 Coordination Score)
  - Centralized clinical ABO/Rh compatibility rules in `blood_compatibility.py`
  - Considers availability, service zone proximity, 90-day donation interval, and emergency urgency
  - **Clinical Safety Disclaimer**: Strictly distinguished from medical crossmatching; no clinical compatibility guarantee claims
- **Platform Administration**:
  - Healthcare facility verification review queue (Approve or Reject with reason)
  - Global blood requests monitor
  - Donor directory
  - Regulatory audit trail logs
- **Modern Startup UI**:
  - Built with React 19, Tailwind CSS v4, Lucide Icons, and Framer Motion
  - Mobile-first responsive layout with mobile bottom navigation
  - 1-Click demo credential fill banner

---

## 3. Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, Lucide React, Framer Motion, React Router v7
- **Backend**: Python 3.13, FastAPI, Uvicorn, SQLAlchemy, SQLite (relational, zero external setup)
- **Security**: Bcrypt password hashing, PyJWT bearer token authorization, Role-Based Access Control (`DONOR`, `HOSPITAL`, `ADMIN`)

---

## 4. Folder Structure

```
oorum-blood/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   ├── blood_compatibility.py    # Centralized ABO/Rh compatibility & disclaimers
│   │   │   ├── matching_service.py       # Deterministic scoring & coordination heuristics
│   │   │   └── ai_service.py             # AIService abstraction interface & factory
│   │   ├── api/
│   │   │   ├── auth.py                   # Authentication endpoints
│   │   │   ├── donor.py                  # Donor profile, availability, requests, responses
│   │   │   ├── hospital.py               # Blood requests CRUD, matches, contact
│   │   │   ├── admin.py                  # Facility verification, stats, audit
│   │   │   └── notifications.py          # Notification center
│   │   ├── auth/
│   │   │   ├── security.py               # Bcrypt hashing & JWT handling
│   │   │   └── dependencies.py           # Role-based dependency injection
│   │   ├── database/
│   │   │   ├── session.py                # SQLite session and engine
│   │   │   └── seed_data.py              # Realistic demo dataset
│   │   ├── models/
│   │   │   └── models.py                 # SQLAlchemy relational schemas
│   │   ├── schemas/
│   │   │   └── schemas.py                # Pydantic validation schemas
│   │   ├── services/
│   │   │   └── audit_service.py          # Audit logs & notification dispatcher
│   │   └── main.py                       # FastAPI application entry point with CORS
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── assets/                       # Brand logo SVG & icons
│   │   ├── components/                   # Buttons, inputs, modals, cards, badges, timelines
│   │   ├── context/                      # AuthContext, NotificationContext
│   │   ├── layouts/                      # RootLayout, DashboardLayout
│   │   ├── pages/
│   │   │   ├── public/                   # HomePage, HowItWorksPage, AboutPage
│   │   │   ├── auth/                     # DonorLogin, DonorRegister, HospitalLogin, HospitalRegister, AdminLogin
│   │   │   ├── donor/                    # Dashboard, Profile, Availability, Requests, Notifications, History, Impact, Settings
│   │   │   ├── hospital/                 # Dashboard, CreateRequest, Requests, RequestDetail, Matches, Notifications, Profile, Settings
│   │   │   └── admin/                    # Dashboard, Hospitals, Requests, Donors, Audit
│   │   ├── services/                     # API client wrapper
│   │   ├── utils/                        # Constants, enums, disclaimers
│   │   ├── App.jsx                       # Full route tree
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── start_backend.bat
├── start_frontend.bat
└── README.md
```

---

## 5. Quick Start (Running Locally)

### Prerequisites
- Node.js (v18+) & npm
- Python (v3.10+)

### Start Backend
Configure environment variables in `backend/.env` (see `backend/.env.example`):
- `ADMIN_EMAIL=kailashmahesh249@gmail.com`
- `ADMIN_PASSWORD=<your-secure-admin-password>`
- `SECRET_KEY=<strong-random-secret>`
- `DATABASE_URL=sqlite:///oorum_blood.db` (or your production PostgreSQL URL)

Keep secret values private and never commit `.env` to version control.

```bash
cd backend
python run.py
```
*Backend runs on `http://127.0.0.1:8000` (Swagger docs available at `http://127.0.0.1:8000/docs`). On first launch, the SQLite database is automatically initialized with the single configured administrator account and demo donor/hospital data when `SEED_DEMO_DATA=true`.*

### Start Frontend
```bash
cd frontend
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

Alternatively, double-click `start_backend.bat` and `start_frontend.bat` on Windows.

---

## 6. Pre-Configured Demo Accounts (Donor & Hospital)

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Donor** | `demo.donor@oorumblood.local` | `DemoDonor123!` | O+ Available Donor, Thousand Lights, Chennai |
| **Hospital** | `demo.hospital@oorumblood.local` | `DemoHosp123!` | Example City Hospital (Verified) |
| **Hospital (Pending)** | `careclinic@oorumblood.local` | `DemoClinic123!` | Example Care Clinic (Verification Pending) |


*Note: The top header includes an interactive "Demo Logins" drawer for Donor and Hospital evaluation. Administrative access is strictly restricted to the single configured administrator account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` in backend environment variables); there is no demo admin account.*

---

## 7. AI Matching Engine Architecture

The coordination engine (`backend/app/ai/matching_service.py`) operates deterministically without paid external APIs:

1. **Theoretical Compatibility Filter**: Evaluates recipient vs. donor blood types using RBC compatibility rules centralized in `blood_compatibility.py`.
2. **Active Availability Filter**: Rejects donors marked as `UNAVAILABLE`.
3. **Interval Compliance**: Evaluates days since last donation against standard 90-day intervals.
4. **Service Area Scoring**: Evaluates same-city and immediate neighborhood proximity.
5. **Urgency & Response Reliability**: Applies weights for critical/high emergencies and proven response history.
6. **Output**: Transparent `coordination_score` (0-100) and factor breakdown.
7. **Strict Boundary Policy**: Accompanied by mandatory clinical disclaimer that final eligibility and crossmatching rest with healthcare professionals.

---

## 8. Privacy & Security
- Donor mobile phone numbers are **never publicly exposed**.
- When a hospital clicks *Request Contact*, a notification is dispatched to the donor.
- Contact phone details are revealed to the hospital **only after explicit donor consent**.
- Regulatory audit logs capture all sensitive actions, verifications, and approvals.
