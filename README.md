# OakWatch — Oakland County Monitoring Dashboard

Enterprise monitoring dashboard for Laserfiche Forms, Workflows, and Kofax directories across Oakland County court departments.

---

## 🗂️ Repo Structure

```
oakwatch/
├── frontend/          # React + Vite SPA
├── backend/           # ASP.NET Core 8 Web API
├── docker-compose.yml # Local full-stack dev
└── .github/workflows/ # CI/CD pipelines
```

---

## 🚀 Quick Start (Local Dev)

### Prerequisites
- Node.js 18+
- .NET 8 SDK
- Docker Desktop (optional, for full-stack)
- SQL Server or SQL Server Express

### Frontend
```bash
cd frontend
cp .env.example .env          # set VITE_API_URL
npm install
npm run dev                   # http://localhost:5173
```

### Backend
```bash
cd backend/OakWatch.Api
cp appsettings.Development.json.example appsettings.Development.json
# Edit connection string + JWT secret
dotnet restore
dotnet ef database update     # run migrations
dotnet run                    # http://localhost:5000
```

### Full Stack via Docker
```bash
docker-compose up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# Swagger:  http://localhost:5000/swagger
```

---

## ⚙️ Configuration

### Frontend — `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_TITLE=OakWatch
```

### Backend — `appsettings.Development.json`
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=OakWatch;Trusted_Connection=True;"
  },
  "Jwt": {
    "Secret": "REPLACE_WITH_32_CHAR_SECRET_KEY_HERE",
    "Issuer": "OakWatch",
    "Audience": "OakWatchUsers",
    "ExpiryHours": 8
  },
  "WatchSettings": {
    "PollingIntervalSeconds": 30,
    "NetworkBasePath": "\\\\crtimage1p\\d$\\Oakdocs"
  }
}
```

---

## 🏗️ Architecture

```
Browser (React)
    ↕ REST / SignalR WebSocket
ASP.NET Core 8 API
    ├── AuthController       (JWT login)
    ├── WatchesController    (CRUD watches + counts)
    ├── WatchPollerService   (Background FileSystemWatcher)
    ├── LaserficheService    (LF SDK / REST — stub)
    └── KofaxService         (folder count poller — stub)
SQL Server (watches, users, audit log)
```

---

## 📦 Deployment (AWS)

See `.github/workflows/deploy.yml` for full CI/CD pipeline.

Target: AWS ECS Fargate (or EC2)
- Frontend: S3 + CloudFront
- Backend: ECS Fargate container
- Database: RDS SQL Server or on-prem via VPN tunnel
- Secrets: AWS Secrets Manager

---

## 🔧 Replace These TODOs Before Go-Live

| File | TODO |
|---|---|
| `frontend/.env` | Set real `VITE_API_URL` |
| `appsettings.json` | Real DB connection string |
| `appsettings.json` | Real JWT secret (32+ chars) |
| `Services/LaserficheService.cs` | Plug in LF SDK/REST calls |
| `Services/KofaxService.cs` | Real folder paths |
| `Services/ActiveDirectoryService.cs` | AD LDAP bind |
| `.github/workflows/deploy.yml` | AWS account ID, ECR repo, ECS cluster |
| `frontend/src/assets/logo.svg` | Real Oakland County logo SVG |

---

## 📚 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, React Query |
| Styling | CSS custom properties (no framework dep) |
| Backend | ASP.NET Core 8, EF Core 8 |
| Auth | JWT Bearer + (AD integration stub) |
| Database | SQL Server / EF Core Migrations |
| Real-time | SignalR (stub — ready to wire) |
| CI/CD | GitHub Actions |
| Cloud | AWS ECS, ECR, S3, CloudFront |
| Containers | Docker, docker-compose |

---

## 👤 Default Dev Login
```
Username: admin@oakgov.com
Password: OakWatch2024!
```
*(Change this in `DataSeeder.cs` before any real deployment)*
