# Cadre Care – Advanced Hospital Intelligence Platform

**Actionable medical intelligence for critical care teams.**

Cadre Care (the evolution of CareSync AI) is a full-stack hospital intelligence platform built for the AI Innovation Hackathon. It combines real-time telemetry, predictive AI, and immersive 3D visuals so clinicians, IT teams, and administrators can operate from a single command center. The landing page now showcases a fully lit **FBX anatomical heart** alongside a rotating Human Body Twin to highlight affected organs based on risk.

![png](https://github.com/Reshmagvs/CadreCare_AI_Hackathon/blob/main/cadrecare.png)

## Why Cadre Care
- Rotating 3D heart + human body built with React Three Fiber, Drei, and custom lighting rigs
- Next.js 15 + TailwindCSS frontend featuring Framer Motion, GSAP, and medical-grade UI patterns
- FastAPI backend with async SQLAlchemy, JWT auth, websocket streaming, and seeded demo roles (Admin, IT, Nurse, Doctors with specializations)
- AI engine scaffolding for Isolation Forest, XGBoost, LSTM, and SHAP-based explainability
- Role-aware dashboards for patients, AI predictions, alerts, analytics, reports, infrastructure, and demo simulations
- Docker-first deployment with manual dev setup instructions and seed helpers

---

## System Architecture

| Layer | Stack |
|-------|-------|
| Frontend | Next.js 15 App Router · React 19 · TypeScript · TailwindCSS · Framer Motion · GSAP · React Three Fiber · Drei · Recharts |
| Backend | FastAPI · Async SQLAlchemy · PostgreSQL (or SQLite fallback) · JWT Auth · WebSockets · Isolation Forest · XGBoost · LSTM · SHAP |
| Infrastructure | Docker & Docker Compose · .env-driven configs · Seed scripts |

---

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- Python 3.11+

### Docker Compose (Recommended)

```bash
# Clone and navigate
git clone https://github.com/Reshmagvs/CadreCare_AI_Hackathon.git
cd CadreCare_AI_Hackathon

# Launch everything
docker-compose up --build

# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Manual Setup (Dev Friendly)

**Backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # configure DATABASE_URL if needed
uvicorn app.main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env.local  # set NEXT_PUBLIC_API_URL
npm run dev  # http://localhost:3000
```

If the database is empty, call `POST /auth/seed` or remove `backend/caresyn_ai.db` so the FastAPI lifespan hook can reseed demo users.

---

## Frontend Experience

### Landing / Marketing Site
- Premium hero copy with live stats and CTA buttons (Launch Command Center / Watch Demo)
- **FBX anatomical heart** rendered via React Three Fiber + Drei with pulse + rotation animations
- Sections covering problem statement, platform architecture, AI explainability, and measurable impact metrics

### Command Center (Next.js App Router)
1. **Dashboard** – 3D human body risk visualization, KPI tiles, alerts, patient trends, risk distribution charts
2. **Patients** – Search, CSV upload placeholder, expandable cards with vitals and assigned specialists
3. **AI Predictions** – Mock predictions showing SHAP contributions, recommended actions, and role filters
4. **Alerts** – Severity-colored queue with acknowledge / escalate workflows and role targeting
5. **Analytics** – Recharts-based KPIs (response times, accuracy, ward load, alert trends)
6. **Reports / Users / Infrastructure** – Placeholder experiences for hackathon storytelling
7. **Demo Mode** – Scenario cards that simulate telemetry for live demos

---

## Backend & AI Services
- JWT auth with seeded demo accounts (Admin, IT, Nurse, Doctors: cardio, neuro, pulmo, general)
- Async SQLAlchemy models covering users, patients, vitals, alerts, predictions, and risk scores
- AI scaffolding storing Isolation Forest, XGBoost, LSTM metadata plus SHAP explanation payloads
- Alert routing engine with severity, confidence, recommended actions, and comma-separated `target_roles`
- `/auth/seed` endpoint for manual user seeding when running outside Compose or after DB resets

---

## Project Structure

```
CadreCare_AI_Hackathon/
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI entrypoint + lifespan (migration + seeding)
│   │   ├── models.py       # SQLAlchemy models (users/patients/vitals/alerts/predictions)
│   │   ├── schemas.py      # Pydantic schemas
│   │   ├── auth.py         # JWT utilities and role helpers
│   │   ├── routers/        # auth, patients, vitals, alerts, predictions, analytics, demo, websocket
│   │   └── services/       # AI engine scaffolding
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/app/            # Landing page + dashboard routes
│   ├── src/components/     # UI + 3D components (FBXHeart, HumanBody)
│   ├── src/stores/         # Zustand auth store
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## API Surface (selected)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/login` | POST | Authenticate seeded demo users |
| `/api/auth/me` | GET | Fetch current profile |
| `/api/patients` | GET/POST | Patient list + creation placeholder |
| `/api/vitals` | POST | Record vitals (mock) |
| `/api/alerts` | GET | Active alerts feed |
| `/api/predictions/{id}` | GET | Prediction details with SHAP payload |
| `/api/analytics/dashboard` | GET | Summary stats |
| `/api/demo/scenarios` | GET | Demo simulation definitions |
| `/auth/seed` | POST | Manually trigger demo user seeding |
| `/ws/vitals` | WS | Telemetry stream (demo)

---

## Demo Accounts
- admin@cadrecare.com / Admin@123
- it@cadrecare.com / IT@123
- nurse@cadrecare.com / Nurse@123
- cardio@cadrecare.com / Cardio@123
- neuro@cadrecare.com / Neuro@123
- pulmo@cadrecare.com / Pulmo@123
- doctor@cadrecare.com / Doctor@123

Use the "Demo Login" button on `/auth/signin` to bypass backend auth during rapid demos.

---

## Deployment Notes
- The FBX heart lives at `frontend/public/models/heart.fbx` and is rendered via `src/components/three/FBXHeart.tsx`
- The landing page uses GSAP + Framer Motion animations; adjust global tokens in `src/app/globals.css`
- The backend defaults to SQLite (file `backend/caresyn_ai.db`) but accepts a PostgreSQL `DATABASE_URL`

---

## License

Built for the national-level AI innovation hackathon. Internal demo use only.
