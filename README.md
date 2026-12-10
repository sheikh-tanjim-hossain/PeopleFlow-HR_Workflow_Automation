# PeopleFlow — AI-Powered HR & Workforce Workflow Automation Platform

![React 19](https://img.shields.io/badge/React-19.2-086288?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-15.0-F59E0B)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8_Real--Time-010101?logo=socketdotio&logoColor=white)
![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-AI_CV_Scoring-4285F4?logo=google&logoColor=white)

**PeopleFlow** is a full-stack HR and workforce workflow automation platform built to replace fragmented spreadsheets, manual resume screening, disconnected internal chats, and ad-hoc scheduling with a unified, role-aware digital workspace.

It combines **role-based HR & employee portals**, **organizational role and team management**, **real-time 1-to-1 WebSocket messaging**, **personal daily schedules & interactive calendars**, and an **AI-powered recruitment pipeline** that parses candidate PDF CVs and evaluates job fit (`0–100` confidence score, strengths, gaps, and executive summary) using **Google Gemini**.

---

## Table of Contents

1. [Problem Statement & Consequences](#1-problem-statement--consequences)
2. [Proposed Solution — How PeopleFlow Solves It](#2-proposed-solution--how-peopleflow-solves-it)
3. [Core Features Overview](#3-core-features-overview)
   - [Role-Based Functional Breakdown](#role-based-functional-breakdown)
4. [End-to-End System Workflows](#4-end-to-end-system-workflows)
5. [System Architecture & Technical Details](#5-system-architecture--technical-details)
   - [Tech Stack](#51-tech-stack)
   - [Monorepo Folder Structure](#52-monorepo-folder-structure)
   - [Database Schema & Data Relationships](#53-database-schema--data-relationships)
   - [REST API Reference](#54-rest-api-reference)
   - [Real-Time WebSocket Events (`Socket.IO`)](#55-real-time-websocket-events-socketio)
   - [Frontend Routing & Guard Architecture](#56-frontend-routing--guard-architecture)
   - [Security, Privacy & Performance Engineering](#57-security-privacy--performance-engineering)
6. [Getting Started (Local Development)](#6-getting-started-local-development)
7. [Environment Variables Reference](#7-environment-variables-reference)
8. [Database Seeding & Demo Credentials](#8-database-seeding--demo-credentials)
9. [Production Deployment (Vercel + Render)](#9-production-deployment-vercel--render)
10. [Authors & License](#10-authors--license)

---

## 1. Problem Statement & Consequences

### Challenges in Traditional Human-Powered HR Management

In many growing organizations, Human Resources and daily workforce coordination still rely heavily on manual effort across disconnected spreadsheets, email threads, shared folders, and third-party chat groups:

1. **Manual CV Screening Overload**: A single job opening can attract dozens or hundreds of PDF resumes. HR staff must download each file, read multi-page documents manually, and compare qualifications against job requirements by hand.
2. **Fragmented Employee, Role & Team Records**: Employee profiles, compensation figures, designations, and team assignments live in separate sheets that quickly drift out of sync with actual headcount.
3. **Siloed Internal Communication**: Workplace communication gets scattered across personal messaging apps or slow email chains without organization-level identity verification, directory integration, or unified unread tracking.
4. **Uncoordinated Daily Schedules**: Meetings, interviews, sprint reviews, and daily work blocks are tracked inconsistently, leaving both HR managers and employees without a clear view of today's priorities.
5. **Weak Access Boundaries Around Sensitive Data**: Compensation details, candidate CVs, and internal evaluations are frequently shared via unprotected email attachments or shared drives without strict role-based authorization.

### Real-World Consequences

When HR workflows remain manual and disconnected, organizations suffer measurable operational damage:

- **Slow Time-to-Hire & Lost Talent**: Top candidates accept competing offers while HR spends days or weeks manually triaging PDF resumes.
- **Screening Fatigue & Subjective Bias**: Human reviewers experience cognitive fatigue after reading dozens of CVs, leading to inconsistent evaluation standards and overlooked high-fit applicants.
- **Organizational Blind Spots**: Leadership lacks real-time answers to basic operational questions—*How many active employees do we have? How many engineers hold each role? Who leads each team?*
- **Productivity Friction & Missed Activities**: Employees waste time hunting down colleague contact details, team rosters, or daily meeting schedules.
- **Security & Privacy Exposure**: Confidential salary records, AI/HR hiring evaluations, or candidate PDF resumes risk leaking to unauthorized personnel or external visitors.

---

## 2. Proposed Solution — How PeopleFlow Solves It

**PeopleFlow** consolidates recruitment, people operations, team organization, internal messaging, and daily schedule management into a single role-based platform where repetitive triage is automated and every user sees an interface tailored to their role.

| Traditional HR Problem | Consequence | How PeopleFlow Solves It |
| :--- | :--- | :--- |
| **Manual PDF resume reading** | Slow hiring, recruiter burnout, inconsistent shortlisting | **Automated PDF Parsing + Gemini AI Scoring**: Extracts text from uploaded PDF CVs via `pdf-parse` and evaluates candidates against the exact job description, requirements, and responsibilities—generating a `0–100` confidence score, executive summary, strengths, and gaps sorted highest-to-lowest for HR. |
| **Candidate score leakage / unfair visibility** | Gaming of recruitment prompts, poor candidate UX | **Strict Candidate/HR Separation**: Public applicants receive a clean submission confirmation modal without seeing internal scores; only authenticated HR users can view AI scores, summaries, and private PDF CV files. |
| **Scattered employee & headcount spreadsheets** | Outdated org data, manual counting errors | **Live Workforce Directory & KPIs**: Centralized employee onboarding with photo upload, dynamic role creation with live employee-per-role counts, and live HR dashboard counters for total employees and active teams. |
| **Unclear team ownership & structure** | Poor cross-team visibility for employees | **Structured Team Management**: HR creates and edits teams with departments, team leads, and member rosters; employees get a dedicated **My Team** view and an **All Members** directory linking directly to colleague profiles. |
| **Disconnected workplace chat** | Context switching, missed messages | **Built-in Real-Time Messaging (`Socket.IO`)**: Instant 1-to-1 messaging between any employee and HR directly from profiles or the Inbox, complete with MongoDB history persistence, live navbar unread badges, and `Sent`/`Seen` read receipts. |
| **Forgotten interviews & daily tasks** | Missed meetings, poor personal planning | **Personal Schedule & Interactive Calendar**: Both HR and non-HR employees can plan, filter, edit, complete, and delete their own schedule items—surfaced automatically in **Today's Schedule** on their dashboard and in a monthly calendar view. |

---

## 3. Core Features Overview

### For HR Administrators (`role: "hr"`)
- **Live HR Dashboard**: Displays real-time total employees, total/active teams, **Today's Schedule** with direct edit & calendar links, and leave request overview.
- **Employee Onboarding (`Add Employee`)**: Creates employee accounts with profile image upload (`JPG`/`PNG`/`WEBP` up to `5 MB`), role assignment, compensation, age, and address.
- **Role Management (`Create Role`)**: Defines organizational designations with responsibilities, descriptions, and live employee counts per role.
- **Team Management (`Create Team` & `Edit Team`)**: Builds teams with unique names, departments, team leads, status (`Active`/`Archived`), and searchable multi-employee member selectors.
- **Vacancy Publishing (`Post Vacancy`)**: Publishes rich job openings linked to organizational roles, salary ranges (`BDT`/`USD`/negotiable), work modes (`On-site`/`Remote`/`Hybrid`), employment types, deadlines, responsibilities, requirements, and perks.
- **AI-Assisted Applicant Review (`See Applications`)**: Tracks total CV submissions per job opening and lists candidates ranked from highest (`100`) to lowest (`0`) AI fit score with color-coded fit badges (`High Fit`, `Moderate Fit`, `Low Fit`), animated confidence progress bars, AI-generated summaries, strengths/gaps chips, and one-click full PDF viewing.

### For Employees (Non-HR Roles: `sr dev`, `jr dev`, `qa engineer`, etc.)
- **Personalized Employee Dashboard**: Greets the logged-in employee by name, displays **Today's Schedule**, project progress bars, team preview, and task metrics.
- **My Team Directory (`My Team`)**: Shows every team the employee belongs to, highlights the designated Team Lead and the user's own badge (`You`), supports member search, and links directly to colleague profiles.
- **Self-Service Profile Management**: View any colleague's public workplace profile (`All Members` right sidebar) and edit own personal info, avatar, or password (while salary and role assignments remain strictly HR-controlled).

### Shared Across All Authenticated Users (HR & Employees)
- **Real-Time 1-to-1 Messaging**: Direct messaging from any employee profile or `/inbox`, powered by `Socket.IO` rooms with instant unread badge updates in the top header.
- **My Schedule & Calendar (`/schedule` & `/schedule/calendar`)**: Full personal schedule CRUD (`Scheduled`, `Completed`, `Cancelled`) with `All / Today / Upcoming / Past` tabs, search, and a 42-cell monthly calendar grid with day-level dot indicators.
- **Responsive Dual-Sidebar Layout & Subtle Motion UI**: Collapsible desktop left navigation and right **All Members** directory, mobile/tablet slide-in drawers (`< 1280px`), shared `layoutId` active nav pill, and `MotionConfig reducedMotion="user"` animations.

### For External Candidates & Public Visitors (No Login Required)
- **Public Job Board (`/vacancies`)**: Searchable, filterable career portal accessible to logged-out visitors and internal employees alike.
- **Vacancy Details & PDF CV Application (`/vacancies/:jobId`)**: Full role breakdown and validated readable-PDF CV upload form (`max 5 MB`) with duplicate-application protection and instant submission confirmation popup.

---

### Role-Based Functional Breakdown

PeopleFlow has three actor types. Access is enforced **twice**: in the frontend (route guards and role-specific sidebars) and in the backend (signed-JWT middleware, role guards, and per-record ownership checks).

| Actor | How they are identified | Entry point after login |
| :--- | :--- | :--- |
| **HR Administrator** | JWT `role === "hr"` | `/hr/dashboard` |
| **Employee** (`sr dev`, `jr dev`, `qa engineer`, any non-HR role) | Valid JWT with any other role title | `/dashboard` |
| **Public Visitor / Candidate** | No account, no login | `/vacancies` |

#### Permission Matrix

| Capability | HR | Employee | Public / Candidate |
| :--- | :---: | :---: | :---: |
| Log in / log out | ✅ | ✅ | — |
| View public job board & vacancy details | ✅ | ✅ | ✅ |
| Submit a PDF CV to a vacancy | — | — | ✅ |
| See own AI fit score after applying | — | — | ❌ (confirmation popup only) |
| View AI scores, summaries & candidate PDFs | ✅ | ❌ | ❌ |
| Post a job vacancy | ✅ | ❌ | ❌ |
| Create employee accounts | ✅ | ❌ | ❌ |
| Create roles / view employee count per role | ✅ | ❌ | ❌ |
| Create & edit teams, assign members & lead | ✅ | ❌ | ❌ |
| View HR dashboard KPIs (employees, teams) | ✅ | ❌ | ❌ |
| View teams they belong to (**My Team**) | — (uses Teams page) | ✅ | ❌ |
| Browse **All Members** directory & colleague profiles | ✅ | ✅ | ❌ |
| View any employee's salary | ✅ | ❌ | ❌ |
| Edit own profile, photo & password | ✅ | ✅ | ❌ |
| Edit another employee's profile, salary & role | ✅ | ❌ | ❌ |
| Real-time messaging (any user to any user) | ✅ | ✅ | ❌ |
| Read another person's conversation | ❌ | ❌ | ❌ |
| Personal schedule & calendar (own items only) | ✅ | ✅ | ❌ |
| View/edit someone else's schedule | ❌ | ❌ | ❌ |

#### 👩‍💼 HR Administrator

**Left sidebar**: `Dashboard`, `Schedule`, `Add Employee`, `Create Role`, `Create Team`, `Post Vacancy`, `See Applications`, `Vacancies`.

| Area | What HR can do | Route | Backend endpoint(s) |
| :--- | :--- | :--- | :--- |
| **Dashboard** | Live total employees, total/active teams, today's schedule, leave-request overview | `/hr/dashboard` | `GET /hr/employee/count`, `GET /hr/team/count`, `GET /schedules?date=` |
| **Employee onboarding** | Create accounts with name, email, password, age, salary, address, role and optional profile photo | `/hr/addEmployee` | `POST /auth/createaccount` |
| **Role management** | Create roles; see how many employees hold each role | `/hr/createRole` | `POST /hr/role/create`, `GET /hr/role/all` |
| **Team management** | Create teams; set department, lead, status (`Active`/`Archived`); add/remove members; open and edit any team | `/hr/teams`, `/hr/teams/:teamId` | `POST /hr/team/create`, `GET /hr/team/all`, `GET /hr/team/:teamId`, `PATCH /hr/team/:teamId` |
| **Recruitment: publish** | Post a vacancy tied to a role with salary range, work mode, deadline, responsibilities, requirements, perks | `/hr/postVacancy` | `POST /hr/job/create` |
| **Recruitment: review** | See submissions per opening, ranked by AI score (100→0) with summary, strengths, gaps; open the original PDF | `/hr/applications`, `/hr/applications/:jobId` | `GET /hr/applications/jobs`, `GET /hr/applications/jobs/:jobId`, `GET /uploads/cv/:file` |
| **Employee records** | Edit any employee's profile, salary and role | `/profile/edit/:employeeid` | `PATCH /employee/:employeeId` |
| **Collaboration** | Message anyone, manage own schedule and calendar | `/inbox`, `/schedule` | `/messages/*`, `/schedules/*` |

**Backend enforcement**: everything under `/api/v1/hr`, `POST /auth/createaccount`, and `/uploads/cv` is wrapped in `authMiddleware` with `[{ role: "hr" }]`. Non-HR users receive `401`; on the frontend, `HrAuthPage` redirects them to `/dashboard`.

#### 👨‍💻 Employee (non-HR)

**Left sidebar**: `Dashboard`, `Schedule`, `My Team`, `Vacancies`. The right sidebar (**All Members**) shows their profile card and the full colleague directory.

| Area | What the employee can do | Route | Backend endpoint(s) |
| :--- | :--- | :--- | :--- |
| **Dashboard** | Personalised greeting, today's schedule, projects, team preview, task summary | `/dashboard` | `GET /schedules?date=` |
| **My Team** | See every team they belong to, the team lead, a `You` badge, search teammates, jump to a teammate's profile | `/my-team` | `GET /employee/my-teams` |
| **Directory & profiles** | Browse all members and open a colleague's profile (no salary shown) | `/profile/:employeeid` | `GET /employee/all`, `GET /employee/:employeeId` |
| **Own profile** | Update name, email, age, address, photo and password. Salary and role fields are not shown or accepted | `/profile`, `/profile/edit/:employeeid` | `PATCH /employee/:employeeId` |
| **Messaging** | Message any colleague or HR; unread badge in the header; `Sent`/`Seen` receipts | `/inbox`, `/message/:employeeid` | `/messages/*` + `Socket.IO` |
| **Schedule & calendar** | Add, edit, complete, cancel, delete own items; filter by All/Today/Upcoming/Past; monthly calendar | `/schedule`, `/schedule/calendar` | `/schedules/*` |
| **Career board** | Browse open vacancies from the left sidebar (the same public pages candidates see) | `/vacancies` | `GET /jobs`, `GET /jobs/:jobId` |

**What an employee can never do**: open any `/hr/*` page (redirected to `/dashboard`), call any `/api/v1/hr/*` endpoint, create accounts, view salaries, see AI scores or candidate CVs, or read/modify another person's messages or schedule.

#### 🌐 Public Visitor / Job Candidate

**Navigation**: top navbar with `Vacancies` only (no sidebars, no account).

| Step | What the candidate does | Route | Backend endpoint |
| :--- | :--- | :--- | :--- |
| 1 | Browse and filter open vacancies by keyword, employment type and work mode | `/vacancies` | `GET /jobs` |
| 2 | Read the full description, requirements, responsibilities, perks and deadline | `/vacancies/:jobId` | `GET /jobs/:jobId` |
| 3 | Submit name, email, optional phone/cover note and a readable PDF CV (max 5 MB) | `/vacancies/:jobId` | `POST /jobs/:jobId/apply` (rate-limited, 10 requests / 15 min / IP) |
| 4 | Receive a **"CV Submitted Successfully"** popup | — | `201` response, **score intentionally omitted** |

**What a candidate can never do**: see their AI score or summary, download any CV, access any authenticated page, or apply twice to the same job with the same email (unique `(job, applicantEmail)` index).

#### How enforcement is layered

| Layer | Mechanism | Protects |
| :--- | :--- | :--- |
| Frontend routing | `AuthenticatedRoutes` → `GetLoggedInUserLoader`; `HrAuthPage` for `/hr/*`; `ScheduleAuthGuard` for schedules | UI access, redirects to `/auth/login` or `/dashboard` |
| Frontend UI | `HomePage` mounts `HrSidebar` or `EmployeeSidebar` by role; edit/salary fields hidden for non-HR | Showing only relevant actions |
| Backend auth | Signed `httpOnly` JWT cookie verified by `auth.middleware.js` | Every non-public endpoint |
| Backend role guard | `authMiddleware(req, res, next, [{ role: "hr" }])` | `/hr/*`, account creation, CV downloads |
| Backend ownership | Participant checks on messages; `authorizeScheduleOwnership` on schedules | Private conversations and schedules |
| Data layer | `select: false` on `password`, `salary`, `extractedCvText` | Accidental leakage in queries |

---

## 4. End-to-End System Workflows

### High-Level Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Frontend (React 19 + Vite + React Router v7)"]
        PublicUI["Public Vacancies & CV Apply"]
        HRPortal["HR Portal & AI Review"]
        EmpPortal["Employee Portal & My Team"]
        ChatSchedule["Real-Time Chat & Schedule Calendar"]
    end

    subgraph Server["Backend (Node.js + Express 5 + Socket.IO)"]
        AuthMW["JWT Cookie Auth & RBAC Middleware"]
        REST["REST Controllers & Validation Services"]
        WS["Socket.IO Real-Time Engine"]
        MulterPDF["Multer Uploads + pdf-parse v2"]
    end

    subgraph External["Persistence & AI"]
        Mongo[("MongoDB Atlas / Mongoose 9")]
        FS[("Protected Disk Storage /uploads")]
        Gemini["Google Gemini AI API"]
    end

    PublicUI -->|"HTTPS REST (JSON / Multipart)"| REST
    HRPortal -->|"Signed httpOnly Cookie"| AuthMW
    EmpPortal -->|"Signed httpOnly Cookie"| AuthMW
    ChatSchedule <-->|"WebSocket + REST Fallback"| WS
    AuthMW --> REST
    REST --> MulterPDF
    MulterPDF --> FS
    MulterPDF -->|"Extracted CV + Job Context"| Gemini
    REST --> Mongo
    WS --> Mongo
```

---

### Workflow 1: Authentication & Adaptive Role-Based Routing

1. **Login (`POST /api/v1/auth/login`)**: The user signs in with email and password. Express verifies the `bcryptjs` password hash, signs a JWT containing `{ _id, name, role }`, and issues a **signed `httpOnly` cookie** (`SameSite=Lax` in local HTTP, `SameSite=None; Secure` in cross-origin HTTPS deployments).
2. **Session Verification (`GET /api/v1/auth/varify`)**: On protected route navigation, React Router's `GetLoggedInUserLoader` verifies the cookie and hydrates `userContext`.
3. **Role-Adaptive UI**:
   - Root `/` automatically redirects `"hr"` users to `/hr/dashboard` and all other roles to `/dashboard`.
   - `HomePage` renders `HrSidebar` for HR users and `EmployeeSidebar` for non-HR employees, alongside the collapsible `RightSidebar` (**All Members**).
   - Public `/vacancies` pages adapt automatically via `PublicVacanciesLayout`: logged-out visitors see **Vacancies** in the top navbar on a clean full-width layout, while logged-in users see **Vacancies** inside their left sidebar with their workspace chrome intact.

---

### Workflow 2: Recruitment & AI CV Screening Pipeline

```mermaid
sequenceDiagram
    actor HR as HR Manager
    actor Candidate as Job Applicant
    participant FE as React Frontend
    participant BE as Express Backend
    participant PDF as pdf-parse v2
    participant AI as Google Gemini API
    participant DB as MongoDB

    HR->>FE: Fill Post Vacancy form (/hr/postVacancy)
    FE->>BE: POST /api/v1/hr/job/create
    BE->>DB: Save validated Job opening (status: Open)

    Candidate->>FE: Browse /vacancies/:jobId & upload PDF CV
    FE->>BE: POST /api/v1/jobs/:jobId/apply (multipart/form-data)
    BE->>BE: Rate-limit check + PDF magic-byte (%PDF-) validation
    BE->>PDF: Extract selectable text from uploaded PDF
    PDF-->>BE: Normalized CV text (min 50 chars)
    BE->>AI: Structured prompt (Vacancy specs + Candidate CV text)
    AI-->>BE: JSON { fitScore: 0-100, summary, strengths[], gaps[] }
    BE->>DB: Store JobApplication + cvPath + AI evaluation
    BE-->>FE: 201 Created (score omitted from public response!)
    FE-->>Candidate: Show "CV Submitted Successfully" popup modal

    HR->>FE: Open See Applications (/hr/applications/:jobId)
    FE->>BE: GET /api/v1/hr/applications/jobs/:jobId
    BE->>DB: Query applications sorted by fitScore DESC
    DB-->>FE: Ranked candidates (100 -> 0) + AI summaries
    HR->>BE: Click candidate card -> GET /uploads/cv/<file>.pdf (HR cookie verified)
```

- **Scam/Scan & Error Safety**: If an uploaded file isn't a real PDF, represents a scanned image without selectable text (`< 50` characters), duplicates an existing `(job, applicantEmail)` application, or if AI evaluation fails, the backend automatically deletes the uploaded orphan PDF from `uploads/cv` so disk storage stays clean.
- **High-Availability AI Model Fallback**: `gemini.service.js` requests strict JSON output (`responseMimeType: "application/json"`) from `GEMINI_MODEL` (defaulting to `gemini-3.5-flash-lite`) with automatic retry and fallback across backup Gemini Flash models on transient `503`/`429` spikes.

---

### Workflow 3: People Operations — Roles, Onboarding & Teams

1. **Define Roles (`/hr/createRole`)**: HR creates roles (e.g., `hr`, `sr dev`, `jr dev`, `qa engineer`). `GET /api/v1/hr/role/all` aggregates `EmployeeModel` counts per role so HR immediately sees live staffing distribution.
2. **Onboard Employees (`/hr/addEmployee`)**: HR creates employee accounts with optional profile photos stored under `uploads/profiles/`. Passwords are automatically hashed via Mongoose `pre("save")` hooks, and `salary` / `password` fields use `select: false` at the schema level so they never leak into general directory queries.
3. **Assemble Teams (`/hr/teams` & `/hr/teams/:teamId`)**: HR groups employees into departments and teams, assigns an optional `teamLead` (automatically included in the member roster), and edits rosters inline. Non-HR employees view their assigned squads via `/my-team`.

---

### Workflow 4: Real-Time 1-to-1 Messaging (`Socket.IO`)

1. **Authenticated Handshake**: When a user logs in, `SocketProvider` establishes a `Socket.IO` connection with `withCredentials: true`. The server parses `cookieParser.signedCookie` from the handshake headers, verifies the JWT, confirms the employee exists in MongoDB, and joins the socket into personal room `user:<employeeId>`.
2. **Sending & Persisting Messages**:
   - Clicking **Send Message** on any colleague's profile (`/profile/:employeeid`) opens `/message/:employeeid`.
   - Sending a message emits `message:send` (or falls back seamlessly to `POST /api/v1/messages/send/:userId` if WebSockets are temporarily disconnected).
   - The message is stored as plain text in `MessageModel`, emitted in real time to both `user:<receiverId>` and `user:<senderId>` via `message:receive`, and pushes an updated `message:unreadCount` to the recipient's navbar **Inbox** badge.
3. **Read Receipts & Privacy**: Opening a conversation marks incoming messages from that colleague as read (`isRead: true`, `readAt: Date`), resets the unread counter, and notifies the sender (`message:read`) so message bubbles update live from `Sent` to `Seen`. Strict participant checks ensure no user can ever read another user's conversation.

---

### Workflow 5: Personal Daily Schedule & Monthly Calendar

1. **Strict Per-Employee Ownership**: Available to **both HR and non-HR employees** under `/schedule` and `/schedule/calendar`. Every schedule document is bound server-side to `employee: req.jwt._id` (never trusted from request bodies), and `authorizeScheduleOwnership` ensures users can only view, edit, complete, or delete their own entries.
2. **Dashboard Integration**: Both `HrDashboardLoader` and `EmployeeDashboardLoader` fetch `/api/v1/schedules?date=<today>` in local `YYYY-MM-DD` format (avoiding UTC timezone date shifts) to populate **Today's Schedule** on login.
3. **Interactive Monthly Calendar (`/schedule/calendar`)**: Fetches both the selected day's schedule and the active month's entries (`?month=YYYY-MM`) in parallel, rendering indicator dots on days with scheduled activities alongside inline quick-edit, completion toggle, and date-jump controls.

---

## 5. System Architecture & Technical Details

### 5.1 Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React `19.2`, Vite `8.3` | Component architecture, fast HMR, optimized production bundling |
| **Routing & Data** | React Router `7.18` (Data Mode) | Route-level `loader`s, form `action`s, nested layouts, and role guards |
| **Styling & Motion** | Tailwind CSS `4.3`, Motion `15.0` (`motion/react`), Lucide React | Responsive mobile/tablet/desktop design & smooth 60fps micro-interactions |
| **Forms & HTTP** | React Hook Form `7.91`, Axios `1.20` | Client validation, multipart file uploads, credentialed API client |
| **Backend Runtime** | Node.js, Express `5.2` | REST API routing, middleware pipeline, static asset protection |
| **Database & ODM** | MongoDB, Mongoose `9.11` | Schema validation, indexing, aggregation pipelines, relational population |
| **Real-Time Engine** | `socket.io` `4.8` & `socket.io-client` `4.8` | Room-isolated 1-to-1 live chat, unread counters, and read receipts |
| **AI & PDF Pipeline** | `@google/genai` `3.8`, `pdf-parse` `2.4`, Multer `2.5` | Secure multipart uploads, PDF text extraction, structured Gemini CV scoring |
| **Auth & Security** | `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `cors` | Signed `httpOnly` JWT cookies, password hashing, cross-origin credentialing |

---

### 5.2 Monorepo Folder Structure

```text
People Flow - HR Software/
├── BackEnd/
│   ├── src/
│   │   ├── config/
│   │   │   └── config.db.js                  # MongoDB connection setup
│   │   ├── controller/
│   │   │   ├── auth/                         # Login, logout, verify, createAccount
│   │   │   ├── employee/                     # Profile, all members, update profile, my-teams
│   │   │   ├── hr/                           # Roles, teams, job creation, applicant review, KPI counts
│   │   │   ├── job/                          # Public vacancies list, details, PDF CV application
│   │   │   ├── message/                      # Inbox, conversation history, unread count, send, mark read
│   │   │   └── schedule/                     # Personal schedule CRUD & date/month filtering
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js            # Signed JWT cookie verification & role array guard
│   │   │   ├── cv.upload.middleware.js       # Multer PDF upload + %PDF- magic-byte validation
│   │   │   ├── image.upload.middleware.js    # Multer profile image upload (JPG/PNG/WEBP, 5MB)
│   │   │   ├── rateLimit.middleware.js       # Sliding-window IP rate limiter for public CV submissions
│   │   │   └── scheduleAuth.middleware.js    # Active employee & per-schedule ownership guards
│   │   ├── model/                            # 7 Mongoose schemas (Role, Employee, Team, Job, Application, Message, Schedule)
│   │   ├── routers/                          # Modular Express v5 routers mounted under /api/v1/*
│   │   ├── seed/
│   │   │   ├── seedAll.js                    # Seeds 4 roles, 10 demo employee accounts, and 3 teams
│   │   │   └── seedJobs.js                   # Seeds 10 realistic open job vacancies
│   │   ├── service/
│   │   │   ├── gemini.service.js             # Google Gemini structured JSON CV evaluation + model fallback
│   │   │   ├── message.service.js            # Shared message persistence & inbox aggregation logic
│   │   │   ├── pdf.service.js                # pdf-parse v2 text extraction & whitespace normalization
│   │   │   ├── schedule.service.js           # Schedule date/time normalization & payload validation
│   │   │   └── team.service.js               # Team member deduplication, lead inclusion & validation
│   │   ├── socket/
│   │   │   ├── io.js                         # Singleton Socket.IO instance registry
│   │   │   └── socket.js                     # Signed-cookie WS handshake & real-time messaging handlers
│   │   ├── utils/
│   │   │   ├── apiResponse.js                # Standardized JSON envelope { success, statusCode, message, data, error }
│   │   │   └── corsConfig.js                 # Multi-origin CORS & environment-aware cookie flags
│   │   ├── app.js                            # Express app assembly, route mounting & global error handler
│   │   └── server.js                         # HTTP + Socket.IO server bootstrap
│   └── uploads/
│       ├── profiles/                         # Publicly served employee avatars
│       └── cv/                               # HR-protected candidate PDF resumes
│
├── FrontEnd/
│   ├── src/
│   │   ├── action/                           # React Router actions (auth, HR, profile, jobs, schedule)
│   │   ├── component/                        # Header, Footer, Sidebar, RightSidebar, GlobalSpinner, MotionPrimitives
│   │   │   ├── employee/                     # EmployeeSidebar
│   │   │   └── hr/                           # HrSidebar, TeamMemberSelector
│   │   ├── contexProvider/                   # userContext, socketContext, sidebarContext
│   │   ├── lib/
│   │   │   ├── axios.js                      # Credentialed Axios instance (/api/v1)
│   │   │   ├── baseUrl.js                    # Base URL normalizer & HTTPS Mixed-Content auto-upgrader
│   │   │   └── socket.js                     # Socket.IO client factory
│   │   ├── loader/                           # React Router loaders for parallel data fetching
│   │   ├── pages/                            # Auth, HR, Employee, Job, Messages, Profile & Schedule views
│   │   ├── utils/
│   │   │   └── scheduleUtils.js              # Timezone-safe YYYY-MM-DD & HH:mm calendar helpers
│   │   ├── App.jsx                           # Root shell with MotionConfig, Header, GlobalSpinner & Footer
│   │   ├── index.css                         # Tailwind v4 @theme brand tokens & custom scrollbar polish
│   │   └── router.jsx                        # Complete browser router tree & nested auth guards
│   └── vercel.json                           # SPA rewrite rule for Vercel deployment
└── README.md
```

---

### 5.3 Database Schema & Data Relationships

```mermaid
erDiagram
    ROLE ||--o{ EMPLOYEE : "assigned to"
    ROLE ||--o{ JOB : "categorizes"
    EMPLOYEE ||--o{ TEAM : "creates / leads"
    TEAM }o--o{ EMPLOYEE : "contains members"
    EMPLOYEE ||--o{ JOB : "posts"
    JOB ||--o{ JOB_APPLICATION : "receives"
    EMPLOYEE ||--o{ MESSAGE : "sends / receives"
    EMPLOYEE ||--o{ SCHEDULE : "owns"

    ROLE {
        ObjectId _id
        string title
        string responsibility
        string description
    }
    EMPLOYEE {
        ObjectId _id
        string name
        string email "unique"
        string password "select: false"
        number age
        number salary "select: false"
        boolean isEmployed
        ObjectId role
        string address
        string img
    }
    TEAM {
        ObjectId _id
        string name "unique"
        string department
        string description
        ObjectId teamLead
        ObjectId[] team
        string status "Active | Archived"
        ObjectId createdBy
    }
    JOB {
        ObjectId _id
        string title
        ObjectId role
        string department
        string employmentType
        string workMode
        string location
        string experienceLevel
        number vacancies
        object salaryRange
        Date applicationDeadline
        string description
        string[] responsibilities
        string[] requirements
        string[] benefits
        string status "Open | Closed | Draft"
        ObjectId postedBy
    }
    JOB_APPLICATION {
        ObjectId _id
        ObjectId job
        string applicantName
        string applicantEmail
        string applicantPhone
        string coverNote
        string cvPath
        string extractedCvText "select: false"
        number fitScore "0-100"
        object aiEvaluation "summary, strengths, gaps"
        string status
    }
    MESSAGE {
        ObjectId _id
        ObjectId sender
        ObjectId receiver
        string content
        boolean isRead
        Date readAt
    }
    SCHEDULE {
        ObjectId _id
        ObjectId employee
        string title
        string description
        string date "YYYY-MM-DD"
        string startTime "HH:mm"
        string endTime "HH:mm"
        string location
        string type
        string status "Scheduled | Completed | Cancelled"
    }
```

**Key Index & Data Integrity Guarantees**:
- `Employee`: Unique lowercase `email`; automatic `bcryptjs` hashing on `save` and `findOneAndUpdate`; `password` and `salary` hidden by default (`select: false`).
- `Team`: Unique `name`; non-empty `team` member array validation; indexed on `{ status: 1, createdAt: -1 }`.
- `Job`: Indexed on `{ status: 1, applicationDeadline: 1 }` and `{ role: 1, createdAt: -1 }`.
- `JobApplication`: Compound **unique** index on `{ job: 1, applicantEmail: 1 }` preventing duplicate CV submissions for the same job; `extractedCvText` hidden from normal queries (`select: false`).
- `Message`: Compound indexes on `{ sender: 1, receiver: 1, createdAt: 1 }` (fast conversation history) and `{ receiver: 1, isRead: 1, sender: 1 }` (fast unread counters).
- `Schedule`: Compound index on `{ employee: 1, date: 1, startTime: 1 }` for rapid daily and monthly calendar queries.

---

### 5.4 REST API Reference

All endpoints are prefixed with `/api/v1` and return a standardized `ApiResponse` JSON payload:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation description",
  "data": {},
  "error": null
}
```

#### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Authenticates email/password and sets signed `httpOnly` JWT cookie |
| `GET` | `/auth/varify` | Authenticated | Verifies session cookie and returns `{ _id, name, role }` |
| `POST` | `/auth/logout` | Authenticated | Clears session cookie |
| `POST` | `/auth/createaccount` | **HR Only** | Creates a new employee account (`multipart/form-data` with optional image or JSON) |

#### HR Operations (`/api/v1/hr`) — *Strictly HR Role Guarded*
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/hr/role/create` | **HR Only** | Creates a new organizational role |
| `GET` | `/hr/role/all` | **HR Only** | Lists all roles enriched with live `employeeCount` |
| `GET` | `/hr/employee/count` | **HR Only** | Returns live total employee count for the HR dashboard |
| `POST` | `/hr/team/create` | **HR Only** | Creates a team with validated employee IDs and optional team lead |
| `GET` | `/hr/team/all` | **HR Only** | Lists all teams with populated members and team lead details |
| `GET` | `/hr/team/count` | **HR Only** | Returns `{ totalTeams, activeTeams }` for the HR dashboard |
| `GET` | `/hr/team/:teamId` | **HR Only** | Returns full details and member roster for a single team |
| `PATCH` | `/hr/team/:teamId` | **HR Only** | Updates team metadata, status, lead, and member roster |
| `POST` | `/hr/job/create` | **HR Only** | Publishes a new job vacancy |
| `GET` | `/hr/applications/jobs` | **HR Only** | Lists all job openings with total CV `applicationCount` per opening |
| `GET` | `/hr/applications/jobs/:jobId` | **HR Only** | Lists submitted CVs for a job sorted by `fitScore` (`100 -> 0`) |

#### Employee & Directory (`/api/v1/employee`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/employee` | Authenticated | Returns the logged-in user's full employee profile |
| `GET` | `/employee/all` | Authenticated | Lists all employees for the **All Members** directory and team selectors |
| `GET` | `/employee/my-teams` | Authenticated | Lists all active teams to which the logged-in employee belongs |
| `GET` | `/employee/:employeeId` | Authenticated | Fetches a specific employee's profile (HR also receives salary details) |
| `PATCH` | `/employee/:employeeId` | Self or **HR** | Updates profile info, avatar, or password (role & salary restricted to HR) |

#### Public Job Vacancies & CV Submission (`/api/v1/jobs`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/jobs` | Public | Lists all open, non-expired job vacancies |
| `GET` | `/jobs/:jobId` | Public | Returns full description, requirements, responsibilities, and perks |
| `POST` | `/jobs/:jobId/apply` | Public *(Rate-Limited)* | Uploads readable PDF CV (`cv` field), runs Gemini AI scoring, stores application |

#### Real-Time Messaging REST Endpoints (`/api/v1/messages`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/messages/inbox` | Authenticated | Lists active 1-to-1 conversations sorted by latest message + unread counts |
| `GET` | `/messages/unread-count` | Authenticated | Returns total unread message count for the logged-in user |
| `GET` | `/messages/conversation/:userId` | Authenticated *(Participant)* | Fetches full message history with `:userId` and marks incoming messages read |
| `POST` | `/messages/send/:userId` | Authenticated | Sends a message over HTTP (also broadcasts via `Socket.IO` if online) |
| `PATCH` | `/messages/read/:userId` | Authenticated | Marks messages from `:userId` as read |

#### Personal Schedule & Calendar (`/api/v1/schedules`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/schedules` | Authenticated *(Owner)* | Lists caller's schedules (supports `?date=YYYY-MM-DD`, `?month=YYYY-MM`, `?status=`, `?type=`) |
| `POST` | `/schedules` | Authenticated | Creates a new schedule entry owned by `req.jwt._id` |
| `GET` | `/schedules/:scheduleId` | Authenticated *(Owner)* | Fetches a single schedule item after verifying ownership |
| `PATCH` | `/schedules/:scheduleId` | Authenticated *(Owner)* | Updates title, date, start/end times, location, type, status, or notes |
| `DELETE` | `/schedules/:scheduleId` | Authenticated *(Owner)* | Permanently deletes an owned schedule entry |

#### Static Uploads (`/uploads`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/uploads/profiles/:file` | Public | Serves employee profile pictures |
| `GET` | `/uploads/cv/:file` | **HR Only** | Serves candidate PDF resumes (strictly protected by HR JWT middleware) |

---

### 5.5 Real-Time WebSocket Events (`Socket.IO`)

| Event | Direction | Payload | Description |
| :--- | :--- | :--- | :--- |
| `message:send` | Client → Server | `{ receiverId, content }` + Ack callback | Validates, stores in MongoDB, and broadcasts to sender & receiver rooms |
| `message:receive` | Server → Client | Populated `Message` object | Delivered instantaneously to `user:<senderId>` and `user:<receiverId>` |
| `message:markRead` | Client → Server | `{ senderId }` + Ack callback | Marks unread messages from `senderId` as read in active chat |
| `message:read` | Server → Client | `{ byUserId }` | Notifies sender in real time to update message status from `Sent` to `Seen` |
| `message:unreadCount` | Server → Client | `{ unreadCount }` | Pushes live total unread count to update the header badge immediately |

---

### 5.6 Frontend Routing & Guard Architecture

| Route Path | Guard / Layout | View Component | Purpose |
| :--- | :--- | :--- | :--- |
| `/auth/login` | Public | `LoginPage` | Glassmorphic sign-in form |
| `/vacancies` | `PublicVacanciesLayout` | `AllVacanciesPage` | Public/adaptive job vacancies board with search & filters |
| `/vacancies/:jobId` | `PublicVacanciesLayout` | `VacancyDetailsPage` | Full job details & PDF CV submission modal flow |
| `/hr/dashboard` | `AuthenticatedRoutes` → `HrAuthPage` | `HrDashboardPage` | HR KPI overview, Today's Schedule & leave requests |
| `/hr/addEmployee` | `AuthenticatedRoutes` → `HrAuthPage` | `AddEmployeePage` | Employee account creation with photo upload |
| `/hr/createRole` | `AuthenticatedRoutes` → `HrAuthPage` | `CreateRolePage` | Role creation & live employee-per-role directory |
| `/hr/teams` | `AuthenticatedRoutes` → `HrAuthPage` | `CreateTeamPage` | Team creation form & existing teams browser |
| `/hr/teams/:teamId` | `AuthenticatedRoutes` → `HrAuthPage` | `TeamDetailsPage` | Team roster view & inline team/member editor |
| `/hr/postVacancy` | `AuthenticatedRoutes` → `HrAuthPage` | `PostVacancyPage` | Minimalist job opening publisher |
| `/hr/applications` | `AuthenticatedRoutes` → `HrAuthPage` | `HrApplicationsPage` | Job openings list with total CV submission badges |
| `/hr/applications/:jobId` | `AuthenticatedRoutes` → `HrAuthPage` | `HrJobApplicantsPage` | AI-ranked candidate CVs (`100 -> 0`) + full PDF launcher |
| `/dashboard` | `AuthenticatedRoutes` | `EmployeeDashboard` | Employee home, Today's Schedule & project progress |
| `/my-team` | `AuthenticatedRoutes` | `MyTeamPage` | Non-HR employee's assigned teams & clickable teammates |
| `/schedule` | `AuthenticatedRoutes` → `ScheduleAuthGuard` | `SchedulePage` | Personal schedule creation, filtering & management |
| `/schedule/calendar` | `AuthenticatedRoutes` → `ScheduleAuthGuard` | `ScheduleCalendarPage` | Interactive monthly calendar & daily agenda |
| `/inbox` | `AuthenticatedRoutes` | `InboxPage` | Active conversations & colleague quick-message directory |
| `/message/:employeeid` | `AuthenticatedRoutes` | `MessagePage` | Real-time 1-to-1 chat window |
| `/profile` & `/profile/:employeeid` | `AuthenticatedRoutes` | `MyProfilePage` / `ProfilePage` | Employee profile & employment status |
| `/profile/edit/:employeeid` | `AuthenticatedRoutes` | `EditProfilePage` | Profile, avatar & password editor |

---

### 5.7 Security, Privacy & Performance Engineering

- **Signed `httpOnly` Cookies & Cross-Site HTTPS Support**: JWTs are never exposed to `localStorage` (mitigating XSS token theft). `corsConfig.js` and `app.set("trust proxy", 1)` automatically adapt cookie attributes between local HTTP development and cross-site HTTPS production (`Vercel` ↔ `Render`).
- **Defense-in-Depth File Upload Security**:
  - Profile avatars and PDF CVs are stored with randomized timestamps + cryptographic hex suffixes (`path.basename` sanitized) to prevent path traversal and filename collisions.
  - CV uploads verify `.pdf` extension, `application/pdf` MIME type, **and** the binary `%PDF-` magic header on disk before parsing, plus a `15-minute / 10-request` per-IP sliding-window rate limit.
  - Private CVs under `/uploads/cv` are gated by HR authentication middleware so external users cannot enumerate or download resumes even if a URL were guessed.
- **Prompt-Injection & AI Guardrails**: Candidate CV text is truncated to safe bounds, wrapped in explicit `<CANDIDATE_CV_DATA>` delimiters instructing the model to treat resume content strictly as untrusted data, and validated against a strict JSON schema with clamped `0–100` integer scoring.
- **Mixed-Content Protection**: `FrontEnd/src/lib/baseUrl.js` normalizes `VITE_BASE_URL` and automatically upgrades `http://` remote API URLs to `https://` when served from an HTTPS origin.

---

## 6. Getting Started (Local Development)

### Prerequisites
- **Node.js** `v20+` (tested on `v22`) and **npm**
- **MongoDB** (local instance or a free **MongoDB Atlas** cluster)
- **Google Gemini API Key** (free key from Google AI Studio for AI CV evaluation)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd "People Flow - HR Software"
```

### 2. Configure & Start the Backend

```bash
cd BackEnd
npm install
```

Create a `.env` file inside `BackEnd/` (see [Environment Variables Reference](#7-environment-variables-reference)), then seed demo data and start the development server:

```bash
# Optional: seed 4 roles, 10 demo accounts, 3 teams, and 10 open job vacancies
npm run seed:all
npm run seed:jobs

# Start backend with nodemon (defaults to http://localhost:5000)
npm run dev
```

### 3. Configure & Start the Frontend

Open a second terminal:

```bash
cd FrontEnd
npm install
```

Create a `.env` file inside `FrontEnd/`:

```env
VITE_BASE_URL=http://localhost:5000
```

Start the Vite dev server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 7. Environment Variables Reference

### `BackEnd/.env`

```env
# Server & Application
APP_NAME=PeopleFlow
PORT_NUMBER=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/peopleflow

# Authentication & Signed Cookies
JWT_SECRET=replace_with_a_long_random_jwt_secret
COOKIE_SECRET=replace_with_a_long_random_cookie_secret
SESSION_EXPIRE=86400

# CORS (comma-separated origins, or * to allow any origin)
CLIENT_URL=http://localhost:5173

# Google Gemini AI (used for PDF CV fit scoring)
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

### `FrontEnd/.env`

```env
# Base URL of the backend server (without /api/v1 suffix)
VITE_BASE_URL=http://localhost:5000
```

---

## 8. Database Seeding & Demo Credentials

PeopleFlow ships with two idempotent seeding scripts inside `BackEnd/`:

- **`npm run seed:all`** ([seedAll.js](BackEnd/src/seed/seedAll.js)): Creates **4 roles** (`hr`, `sr dev`, `jr dev`, `qa engineer`), **10 demo employee accounts**, and **3 cross-functional teams** (*Frontend Developer Team*, *Backend & Platform Team*, *People & Quality Assurance Team*).
- **`npm run seed:jobs`** ([seedJobs.js](BackEnd/src/seed/seedJobs.js)): Upserts **10 realistic open job vacancies** spanning full-time, part-time, contract, and internship positions across `On-site`, `Remote`, and `Hybrid` work modes.

### Default Demo Accounts (Password for all seeded accounts: `Demo@1234`)

| Name | Email | Role | Portal Access |
| :--- | :--- | :--- | :--- |
| **Ayesha Rahman** | `ayesha.hr@peopleflow.com` | `hr` | Full HR Admin Portal (`/hr/dashboard`) |
| **Nadia Karim** | `nadia.hr@peopleflow.com` | `hr` | Full HR Admin Portal (`/hr/dashboard`) |
| **Rafiq Hasan** | `rafiq.sr@peopleflow.com` | `sr dev` | Employee Portal & Backend Team Lead (`/dashboard`) |
| **Samia Islam** | `samia.sr@peopleflow.com` | `sr dev` | Employee Portal & Frontend Team Lead (`/dashboard`) |
| **Tanvir Ahmed** | `tanvir.sr@peopleflow.com` | `sr dev` | Employee Portal (`/dashboard`) |
| **Farhan Chowdhury** | `farhan.jr@peopleflow.com` | `jr dev` | Employee Portal (`/dashboard`) |
| **Mehedi Hasan** | `mehedi.jr@peopleflow.com` | `jr dev` | Employee Portal (`/dashboard`) |
| **Nusrat Jahan** | `nusrat.jr@peopleflow.com` | `jr dev` | Employee Portal (`/dashboard`) |
| **Tariq Mahmud** | `tariq.qa@peopleflow.com` | `qa engineer` | Employee Portal (`/dashboard`) |
| **Sadia Afrin** | `sadia.qa@peopleflow.com` | `qa engineer` | Employee Portal (`/dashboard`) |

---

## 9. Production Deployment (Vercel + Render)

### Deploying Backend to Render
- **Root Directory**: `BackEnd`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**: Configure all variables from `BackEnd/.env` (`NODE_ENV=production`, `CLIENT_URL=https://your-frontend.vercel.app` or `*`, `MONGODB_URI`, `JWT_SECRET`, `COOKIE_SECRET`, `SESSION_EXPIRE`, `APP_NAME`, `GEMINI_API_KEY`, `GEMINI_MODEL`).

### Deploying Frontend to Vercel
- **Root Directory**: `FrontEnd`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: Set `VITE_BASE_URL=https://your-backend.onrender.com`
- SPA client-side routing is pre-configured via `FrontEnd/vercel.json`.

---

## 10. Authors & License

- **Authors**: Sheikh Tanjim Hossain, Asif-UR Rahman Shuvo, Samia Islam Dipty
- **License**: ISC
