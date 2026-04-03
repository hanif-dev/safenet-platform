# 🛡️ SafeNet Japan | セーフネット・ジャパン
**Anti-Scam & Digital Resilience Platform for Japanese Industry & Government**

---

## Overview

SafeNet Japan is a full-stack threat intelligence platform designed to address Japan's most critical cybersecurity challenges:

| Problem | Annual Impact |
|---------|--------------|
| オレオレ詐欺 (Ore-Ore Scam) | ¥50 billion in losses |
| Phishing (Amazon, Rakuten, banks) | #1 reported cybercrime in Japan |
| Money Laundering (via crypto/wire) | JAFIC reports 500,000+ STRs/year |
| Online Radicalization | Rising PSIA concern |

---

## Tech Stack (Japan High-Demand)

| Layer | Technology | Why Japan |
|-------|-----------|-----------|
| Backend | **FastAPI** (Python) | #1 in fintech & govtech RFPs |
| Frontend | **React + TypeScript** | Standard in SIer (system integrators) |
| ML Engine | **scikit-learn** (TF-IDF + LogReg) | Explainable AI — required for gov compliance |
| Database | **SQLite → PostgreSQL** | Easy migration path |
| Auth | **JWT + bcrypt** | OWASP best practice |
| Container | **Docker + Nginx** | Standard for IaaS deployment |
| Styling | **Tailwind CSS** | Rapid enterprise UI |

---

## Features

### 🔍 Threat Scanner
- **URL Analysis**: 10-point heuristic check (typosquatting, suspicious TLDs, IP-based URLs, brand impersonation, URL shorteners)
- **Text Analysis**: ML model (TF-IDF + Logistic Regression) + 50+ rule patterns
- **Multilingual**: English + Japanese (UTF-8 pattern matching)
- **Categories**: Scam, Phishing, Money Laundering, Radicalization, Malware, Fraud

### 📊 SOC Dashboard
- Real-time threat statistics
- 7-day trend chart
- Threat category breakdown (pie chart)
- Recent scan history table

### 📋 Incident Reports
- Public submission form (no auth required — for citizens)
- Analyst workflow: open → investigating → resolved
- Expandable row details with evidence
- Status filter

### 📚 Cyber Awareness Training
- 4 interactive quiz modules (12 questions total)
- Ore-Ore Scam detection
- Phishing email detection
- AML / JAFIC compliance
- Online radicalization prevention
- Score tracking with pass/fail feedback
- Japanese government resource links

---

## Quick Start

### Option 1: Local Development

```bash
# 1. Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# API docs: http://localhost:8000/api/docs

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

**Demo credentials:**
```
Analyst:  analyst1 / Analyst2024!
Admin:    admin    / SafeNet2024!
```

### Option 2: Docker

```bash
docker-compose up --build
# App:  http://localhost:3000
# API:  http://localhost:8000/api/docs
```

---

## API Reference

```bash
# Auth
POST /api/v1/auth/login       → JWT token
POST /api/v1/auth/register    → Create account

# Scanning (requires auth)
POST /api/v1/scan/url         → {"url": "..."}
POST /api/v1/scan/text        → {"text": "..."}
GET  /api/v1/scan/history     → Recent scans

# Public scanning (no auth — for citizen portal)
POST /api/v1/scan/public/url
POST /api/v1/scan/public/text

# Incident Reports
POST /api/v1/reports/         → Submit (public)
GET  /api/v1/reports/         → List (auth)
PATCH /api/v1/reports/{id}    → Update status (auth)

# Dashboard
GET  /api/v1/dashboard/stats  → Aggregated statistics
```

---

## Deployment: Railway (Free, 5 min)

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

# Backend
cd backend
railway init
railway up

# Set env vars in Railway dashboard:
SECRET_KEY=your-production-secret-key-here
DATABASE_URL=postgresql://...  # Railway provides PostgreSQL free

# Frontend: set VITE_API_URL to your Railway backend URL
cd frontend
railway init
railway up
```

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   SafeNet Japan                      │
├─────────────┬───────────────────────────────────────┤
│  Frontend   │  React + TypeScript + Tailwind         │
│  (Vite)     │  Dashboard | Scanner | Reports |       │
│             │  Awareness Training                    │
├─────────────┼───────────────────────────────────────┤
│  Backend    │  FastAPI + SQLAlchemy                  │
│  (Python)   │  JWT Auth | REST API | CORS            │
├─────────────┼───────────────────────────────────────┤
│  ML Engine  │  scikit-learn Pipeline                 │
│             │  TF-IDF (char n-gram) + LogisticReg    │
│             │  + 50+ regex rules (EN + JA)           │
├─────────────┼───────────────────────────────────────┤
│  Database   │  SQLite (dev) → PostgreSQL (prod)      │
│             │  Users | ScanResults | Reports | IOCs  │
└─────────────┴───────────────────────────────────────┘
```

---

## Compliance Alignment

| Standard | Coverage |
|----------|---------|
| **NISC** National Cybersecurity Strategy | Phishing & scam detection |
| **JAFIC** AML Reporting | Money laundering pattern detection |
| **APPI** (Personal Information Protection Act) | Minimal PII collection |
| **PSIA** Counter-terrorism | Radicalization content flagging |
| **OWASP Top 10** | JWT auth, input validation, CORS |

---

## Roadmap for Portfolio Enhancement

- [ ] Add PostgreSQL for production
- [ ] Integrate Sudachi tokenizer for better Japanese NLP
- [ ] MITRE ATT&CK technique mapping
- [ ] Threat Intelligence IOC database with CSV import
- [ ] Email notifications for critical incidents
- [ ] Export reports to PDF (for government submission)
- [ ] Dark web monitoring module
- [ ] STIX/TAXII threat sharing format

---

## Built By

**Hanif K** | Data Scientist → Cyber Threat Intelligence Analyst  
YSEALI CyberSafe ASEAN Alumni | IBM Cybersecurity Certified | Wo-Men In Tech Security

*This project demonstrates the intersection of NLP, ML, and cybersecurity — the core skills of a CTI Analyst.*
