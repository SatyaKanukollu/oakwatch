# OakWatch — Change Log / TODO Tracker
# ═══════════════════════════════════════════════════════════════════════════════
# Everything marked 🔴 MUST be replaced before production.
# Everything marked 🟡 is working mock code — swap when you're ready.
# Everything marked 🟢 is done and functional as-is.
# ═══════════════════════════════════════════════════════════════════════════════

## ─────────────────────────────────────────────────────────────────────────────
## GROUP 1 — Infrastructure / Server Names
## ─────────────────────────────────────────────────────────────────────────────

| # | File | What to change | Where to get the value |
|---|------|----------------|------------------------|
| 1 | `backend/OakWatch.Api/appsettings.json` | `ConnectionStrings:DefaultConnection` → real SQL Server hostname | Your DBA / IT (e.g. OAK-SQL-01) |
| 2 | `backend/OakWatch.Api/appsettings.json` | `Laserfiche:BaseUrl` → LF REST API URL | Laserfiche admin console or IT |
| 3 | `backend/OakWatch.Api/appsettings.json` | `Laserfiche:RepositoryId` → your repo ID | Laserfiche Web Client → Admin area |
| 4 | `backend/OakWatch.Api/appsettings.json` | `WatchSettings:NetworkBasePaths` → real UNC root paths | Match your Kofax Monitor config.json |
| 5 | `backend/OakWatch.Api/appsettings.json` | `ActiveDirectory:LdapServer` → your DC | IT (e.g. ldap://OAK-DC-01.oakgov.com) |
| 6 | `backend/OakWatch.Api/appsettings.json` | `ActiveDirectory:Domain` → your domain | IT (e.g. OAKGOV) |
| 7 | `backend/OakWatch.Api/appsettings.json` | `ActiveDirectory:BaseDn` → your base DN | IT (e.g. DC=oakgov,DC=com) |
| 8 | `backend/OakWatch.Api/appsettings.json` | `Cors:AllowedOrigins` → production frontend URL | Your CloudFront or custom domain |

## ─────────────────────────────────────────────────────────────────────────────
## GROUP 2 — Secrets (NEVER commit real values to git)
## ─────────────────────────────────────────────────────────────────────────────

| # | File | What to change | Notes |
|---|------|----------------|-------|
| 9  | `appsettings.Development.json` (gitignored) | `Jwt:Secret` | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| 10 | AWS Secrets Manager | `Jwt:Secret` | Store via `aws secretsmanager create-secret` |
| 11 | `backend/OakWatch.Api/appsettings.json` | `Laserfiche:ServiceAccountPass` | Use env var / Secrets Manager — never in file |
| 12 | `backend/OakWatch.Api/Data/DataSeeder.cs` | Admin password hash | Install BCrypt.Net-Next; use `BCrypt.HashPassword("YourPass")` |

## ─────────────────────────────────────────────────────────────────────────────
## GROUP 3 — Watch Paths (real folder paths per department)
## ─────────────────────────────────────────────────────────────────────────────

| # | File | Watch name | Replace `TODO_\\\\...` with real UNC path |
|---|------|------------|------------------------------------------|
| 13 | `DataSeeder.cs` | LF Forms – Circuit Civil      | \\\\lf-server\Forms\CircuitCivil |
| 14 | `DataSeeder.cs` | LF Forms – Circuit Criminal   | \\\\lf-server\Forms\CircuitCriminal |
| 15 | `DataSeeder.cs` | LF Forms – Probate            | \\\\lf-server\Forms\Probate |
| 16 | `DataSeeder.cs` | LF Forms – FOC                | \\\\lf-server\Forms\FOC |
| 17 | `DataSeeder.cs` | LF Forms – Juvenile           | \\\\lf-server\Forms\Juvenile |
| 18 | `DataSeeder.cs` | LF Forms – Clerks             | \\\\lf-server\Forms\Clerks |
| 19 | `DataSeeder.cs` | WF – Circuit Import           | Workflow\CircuitImport |
| 20 | `DataSeeder.cs` | WF – Probate Archive          | Workflow\ProbateArchive |
| 21 | `DataSeeder.cs` | WF – FOC AutoForms            | Workflow\FOCAutoForms |
| 22 | `DataSeeder.cs` | WF – HR Onboarding            | Workflow\HROnboarding |
| 23 | `DataSeeder.cs` | WF – Juvenile Processing      | Workflow\JuvenileProcessing |
| 24 | `DataSeeder.cs` | WF – Treasurer Receipts       | Workflow\TreasurerReceipts |
| 25 | `DataSeeder.cs` | Kofax – Circuit PreProcess    | \\\\crtimage1p\d$\Oakdocs\Processing\Circuit |
| 26 | `DataSeeder.cs` | Kofax – Probate MiFile        | \\\\crtimage1p\d$\ProbateCT\MiFile |
| 27 | `DataSeeder.cs` | Kofax – FOC Laserfiche        | \\\\crtimage1p\d$\Oakdocs\Processing\Laserfiche\FOC |
| 28 | `DataSeeder.cs` | Kofax – HR Processing         | \\\\crtimage1p\d$\Oakdocs\Processing\Laserfiche\HR |
| 29 | `DataSeeder.cs` | Kofax – PreProcess Exceptions | \\\\crtimage1p\d$\Oakdocs\PreProcessing Exceptions |
| 30 | `DataSeeder.cs` | Kofax – Vitals Laserfiche     | \\\\crtimage1p\d$\Oakdocs\Processing\Laserfiche\Vitals |

## ─────────────────────────────────────────────────────────────────────────────
## GROUP 4 — External Service Implementations (code stubs)
## ─────────────────────────────────────────────────────────────────────────────

| # | File | Function | Current state | What to replace with |
|---|------|----------|---------------|----------------------|
| 31 | `Services/ExternalServices.cs` | `KofaxService.GetFolderCountAsync` | 🟡 Mock random count | `Directory.GetFiles(uncPath).Length` |
| 32 | `Services/ExternalServices.cs` | `LaserficheService.GetWorkflowQueueDepthAsync` | 🟡 Mock random count | LF REST API call to `/v1/Repositories/{id}/Workflows/...` |
| 33 | `Services/ExternalServices.cs` | `LaserficheService.GetPendingFormsCountAsync` | 🟡 Mock random count | LF Forms REST API or repository entry query |
| 34 | `Services/ExternalServices.cs` | `ActiveDirectoryService.ValidateCredentials` | 🟡 Dev bypass (any password works) | `PrincipalContext.ValidateCredentials(user, pass)` |
| 35 | `Controllers/AuthController.cs` | Password verification | 🟡 Plain text compare | `BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash)` |

## ─────────────────────────────────────────────────────────────────────────────
## GROUP 5 — Frontend Config
## ─────────────────────────────────────────────────────────────────────────────

| # | File | Variable | Replace with |
|---|------|----------|--------------|
| 36 | `frontend/.env` | `VITE_API_URL` | Real backend URL (e.g. https://api.oakwatch.oakgov.com/api) |
| 37 | `frontend/src/components/DashboardPage.jsx` | `MOCK_WATCHES` block | Remove mock, uncomment `useQuery` with `watchesApi.getAll` |
| 38 | `frontend/src/components/DashboardPage.jsx` | `useEffect` live simulation | Remove mock interval — real data from API/SignalR handles this |
| 39 | `frontend/src/components/LoginPage.jsx` | Mock auth block | Uncomment `await authApi.login(username, password)` |
| 40 | `frontend/src/assets/logo.svg` | Placeholder SVG logo | Replace with official Oakland County logo PNG/SVG from IT |

## ─────────────────────────────────────────────────────────────────────────────
## GROUP 6 — CI/CD (GitHub Actions)
## ─────────────────────────────────────────────────────────────────────────────

| # | File | Variable | Replace with |
|---|------|----------|--------------|
| 41 | `.github/workflows/deploy.yml` | `AWS_REGION` | Your AWS region (e.g. us-east-1) |
| 42 | `.github/workflows/deploy.yml` | `ECR_REPOSITORY` | Your ECR repo name |
| 43 | `.github/workflows/deploy.yml` | `ECS_CLUSTER` | Your ECS cluster name |
| 44 | `.github/workflows/deploy.yml` | `ECS_SERVICE` | Your ECS service name |
| 45 | `.github/workflows/deploy.yml` | `S3_BUCKET` | Your S3 bucket name for frontend |
| 46 | `.github/workflows/deploy.yml` | `CLOUDFRONT_DIST_ID` | Your CloudFront distribution ID |
| 47 | GitHub → Settings → Secrets | `AWS_ACCESS_KEY_ID` | IAM user access key |
| 48 | GitHub → Settings → Secrets | `AWS_SECRET_ACCESS_KEY` | IAM user secret |
| 49 | GitHub → Settings → Secrets | `VITE_API_URL` | Production API URL |

## ─────────────────────────────────────────────────────────────────────────────
## PHASE GUIDE — When to tackle each group
## ─────────────────────────────────────────────────────────────────────────────

### Phase 1 — Local dev (now)
- ✅ Run with all mocks as-is
- Clone repo, `docker-compose up`, open http://localhost:3000

### Phase 2 — Connect real DB
- Complete Group 1 items 1, 8 (SQL Server + CORS)
- Complete Group 2 items 9, 12 (JWT secret + BCrypt)
- Run `dotnet ef migrations add InitialCreate`

### Phase 3 — Connect real Kofax/LF paths
- Complete Group 3 (all 18 UNC paths from your Kofax config.json)
- Complete Group 4 items 31–33 (remove mocks, add real Directory/API calls)
- Confirm service account has READ access to network shares

### Phase 4 — AD Authentication
- Complete Group 1 items 5–7, Group 4 items 34–35
- Set `ActiveDirectory:Enabled = true`
- Test with county service account credentials

### Phase 5 — Cloud Deploy
- Complete Group 5 (frontend .env)
- Complete Group 6 (GitHub Actions + AWS secrets)
- Push to main → GitHub Actions deploys automatically
