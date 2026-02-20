# FakeGuard — Fake Profile Detection Platform

> AI-powered platform for detecting fake social media profiles with real-time risk scoring, team collaboration, and comprehensive analytics.

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js) ![Python](https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi) ![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)

## Features

- **🔍 Profile Scanning** — Analyze individual profiles with 7-factor risk scoring
- **📊 Admin Dashboard** — Charts, stats, and real-time activity monitoring
- **📁 Bulk Scan** — Upload CSV to scan thousands of profiles at once
- **🔔 Real-Time Alerts** — WebSocket-powered live notifications
- **👥 Team Management** — Role-based access (Admin, Analyst, Moderator)
- **🤖 ML Risk Engine** — Heuristic-based scoring via Python FastAPI microservice
- **📈 Comparison Tool** — Side-by-side profile analysis
- **🎨 Premium Dark UI** — Glassmorphism design with smooth animations

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (optional — demo mode works without it)

### 1. Backend (Node.js API)
```bash
cd server
npm install
# Copy .env: cp ../.env.example .env
npm run dev
# Server starts on http://localhost:5000
```

### 2. ML Service (Python FastAPI)
```bash
cd ml-service
pip install -r requirements.txt
python main.py
# ML service starts on http://localhost:8000
```

### 3. Frontend (React + Vite)
```bash
cd client
npm install
npm run dev
# Frontend starts on http://localhost:3000
```

### 4. Seed Demo Data (requires MongoDB)
```bash
cd server
npm run seed
```

## Demo Mode

The platform works **without MongoDB or the ML service** running. Simply start the frontend and backend, then use the **Demo Quick Login** buttons on the login page:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fpd.com | admin123 |
| Analyst | analyst@fpd.com | analyst123 |
| Moderator | moderator@fpd.com | mod123 |

## Architecture

```
├── client/          React + Vite + Tailwind (Port 3000)
├── server/          Node.js + Express API (Port 5000)
└── ml-service/      Python FastAPI (Port 8000)
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register |
| GET | /api/profiles | List profiles |
| POST | /api/profiles/scan | Scan single profile |
| POST | /api/profiles/bulk-scan | Bulk CSV scan |
| GET | /api/profiles/:id | Get profile |
| PUT | /api/profiles/:id/flag | Flag/Ban/Whitelist |
| GET | /api/dashboard/stats | Dashboard data |
| GET | /api/alerts | Get alerts |
| WS | /ws/alerts | Real-time alerts |

## ML Risk Factors

The scoring engine analyzes 7 risk factors:
1. **Account Age vs Activity** — Flags new accounts with high activity
2. **Follower/Following Ratio** — Detects mass following patterns
3. **Profile Completeness** — Missing bio, picture, etc.
4. **Posting Frequency** — Irregular or automated patterns
5. **Bio Keywords** — Suspicious terms detection
6. **Profile Picture** — Default/missing image flag
7. **Engagement Rate** — Low engagement relative to followers

## License

MIT
