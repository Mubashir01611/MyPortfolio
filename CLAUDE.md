# Portfolio website

Personal portfolio for a .NET + Angular developer, built to win freelance clients (Upwork). The owner will share their CV in chat; build the content from it.

## Goal
- Angular frontend + .NET (ASP.NET Core) backend, deployed live.
- The owner also wants to **fully understand** how a site goes live (domain, hosting, database, CI/CD, CORS, secrets), so they can explain it to clients. Explain each step as you go, don't just do it.

## About the owner
- Experienced with manual IIS deployments (publish, upload, keep appsettings/web.config). New to MonsterASP.NET, domains/DNS, GitHub Actions and SQL in VS Code.
- Writes English and Roman Urdu. Reply in the language they use; keep technical terms in English.

## Machine setup (verified 2026-12-19)
- Windows 11. .NET SDKs 7, 8, 10. Node 26 (fine: Angular CLI 22 supports Node >=26; the old "unsupported" warning only applied to Angular 19). npm 11. No global `ng`: use `npx ng` inside `frontend/`. Git. `dotnet-ef` 9.0.0 installed globally.
- SQL Server 2025 Developer, default instance, reachable as `localhost` (Windows auth). The VS Code MSSQL extension is the SQL client.
- Reference project with a working setup: `D:\GitHub\HotelManagementSystem` (Angular 19 + .NET 8, Clean Architecture). Reuse its patterns where useful.

## Hosting plan
- **Backend + database:** MonsterASP.NET (Windows/IIS, free `*.runasp.net` subdomains, EU datacenter). Create the site and database in their panel; keep the database in the same datacenter as the site (collation `SQL_Latin1_General_CP1_CI_AS`, language English).
- **Frontend:** DECIDED by the owner: Vercel (Angular static build). Vercel does support Angular (needs the `dist/<name>/browser` output folder and a `vercel.json` rewrite to `index.html` for route refreshes).
- **CI/CD:** GitHub Actions. In the hotel project the pipeline writes the live API address from a repository **variable** `API_URL` into `environment.prod.ts` before `ng build`.

## Conventions to follow
- `environment.ts` = local dev (API on localhost); `environment.prod.ts` = production, swapped in by `fileReplacements` in `angular.json`.
- Restrict CORS outside Development to an explicit `Cors:AllowedOrigins` list (origin only, no path).
- Never commit secrets (connection strings, JWT key, SMTP password, seed passwords). Locally use `dotnet user-secrets`; on the server use its settings/environment variables.
- Each portfolio feature that needs a database should use EF Core migrations.

## Content
The owner's CV is summarised in `content/cv.md` (read it first). Employer/client projects are confidential: describe generically, no client names or screenshots unless the owner says it's allowed.

## Status
- Proposed plan (awaiting owner's confirmation of pages/style): one-page site with a MY HOTEL live-demo case study, a services section, a "how I deploy" section and a contact form (saves to SQL Server, emails via Hangfire).
- Frontend host decided: Vercel. The owner's real goal is understanding the full request journey (browser -> DNS -> Vercel -> API on MonsterASP.NET/IIS -> SQL Server), so build in small steps and show each hop (DevTools Network tab, logs).
- **Backend scaffolded and tested locally** in `backend/` (net8.0, `Portfolio.sln`): Clean Architecture in `src/` = `Portfolio.Domain` <- `Portfolio.Application` <- `Portfolio.Infrastructure`; `Portfolio.Api` is the composition root. No MediatR/AutoMapper (commercial licences now): plain use-case services, manual mapping, FluentValidation, a small `Result<T>`/`Error` type, problem-details errors, global exception handler, CORS from `Cors:AllowedOrigins`, rate limiting (`contact-form` policy), `/health` with DB check.
- First feature: `POST /api/contact-messages` (+ `GET /api/ping`). EF Core 8 migration `InitialCreate` applied to local `PortfolioDb` (connection string in `appsettings.Development.json`, Windows auth, no secret). On the server set `ConnectionStrings__DefaultConnection` and `Cors__AllowedOrigins__0` as environment variables.
- **Angular 22 app scaffolded** in `frontend/` (project name `portfolio`, standalone components, SCSS, Vitest, no SSR; build output `dist/portfolio/browser`). `environment.ts` (apiUrl `http://localhost:5203`) / `environment.prod.ts` (placeholder `https://CHANGE-ME.runasp.net`, to be overwritten by the pipeline from `API_URL`) wired via `fileReplacements` (verified); `provideHttpClient(withFetch())` registered.
- Git: private GitHub repo `Mubashir01611/MyPortfolio` (remote `origin`, branch `main`). No `user.name`/`user.email` configured on this machine: commits use a one-off identity (GitHub no-reply). `content/cv.md` is in `.gitignore` (it has the owner's Gmail); the site never shows an email, visitors use the contact form.
- **Portfolio site built and tested locally (2026-12-21):** dark theme (+ light toggle, saved in localStorage), one page with hero / about / skills / experience / projects (MY HOTEL case study + this portfolio) / services / "how I deploy" journey / contact. ALL copy lives in `frontend/src/app/content/portfolio.content.ts` (empty `url` in `SOCIAL_LINKS` hides a link; `PROFILE.photo` empty = initials avatar). Employer work is described generically.
- **Admin inbox:** `/admin/login` + `/admin` (lazy-loaded, `noindex`, JWT in sessionStorage, `adminGuard`, `authInterceptor`). API: `POST /api/admin/login`, `GET /api/admin/messages`, `PUT /api/admin/messages/{id}/read`, `DELETE /api/admin/messages/{id}`. Single admin account from config: `Jwt__Key` (>=32 chars), `Admin__Username`, `Admin__Password` (user-secrets locally, env vars on the server; the app refuses to start without them). Login is rate limited (5/min/IP). Migration `AddIsReadToContactMessages` applied locally.
- Tests: backend `backend/tests/Portfolio.Application.Tests` (33, xUnit + Moq + FluentAssertions), frontend 35 Vitest specs. Verified end to end in a real browser locally: form -> 201 -> row in DB -> admin login -> read -> mark read -> delete.
- Profile photo (`frontend/public/profile.jpg`, cropped square, 40 KB) and the LinkedIn/Upwork links are in.
- Not done yet: not deployed (MonsterASP.NET site + DB, run migrations on the live DB, Vercel project + `vercel.json` SPA rewrite, `API_URL` wiring, CORS origin, GitHub Actions); no Hangfire e-mail (owner chose DB + admin inbox instead); custom domain.
