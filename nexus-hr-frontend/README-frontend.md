# NexusHR — Frontend

> React + TypeScript + Vite frontend for the NexusHR HR Management System.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 5 | Build tool & dev server |
| Tailwind CSS | 3 | Utility styling |
| Axios | latest | HTTP client |
| React Router | 6 | Client-side routing |

---

## Project Structure

```
nexus-hr-frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx               # Role-aware sidebar navigation
│   │   ├── ProtectedRoute.tsx       # Route guard (USER + ADMIN)
│   │   ├── AdminProtectedRoute.tsx  # Route guard (ADMIN only)
│   │   ├── ThemeToggle.tsx          # Dark/Light mode toggle button
│   │   ├── FloatingThemeToggle.tsx  # Floating toggle for auth pages
│   │   ├── Modal.tsx                # Reusable modal component
│   │   ├── DataTable.tsx            # Reusable table component
│   │   └── AdminCard.tsx            # Stat card for admin dashboard
│   ├── context/
│   │   └── ThemeContext.tsx         # Global dark/light theme state
│   ├── pages/
│   │   ├── LoginPage.tsx            # User login
│   │   ├── RegisterPage.tsx         # User registration (auto-login)
│   │   ├── AdminLoginPage.tsx       # Admin login
│   │   ├── DashboardPage.tsx        # User dashboard with greeting
│   │   ├── AdminDashboardPage.tsx   # Admin dashboard with stats
│   │   ├── EmployeePage.tsx         # Employee CRUD
│   │   ├── ClientPage.tsx           # Client CRUD
│   │   ├── DepartmentPage.tsx       # Department CRUD
│   │   ├── JobLocationPage.tsx      # Job Location CRUD
│   │   ├── FilterPage.tsx           # Advanced filter & search
│   │   ├── UserProfilePage.tsx      # User profile view & edit
│   │   ├── AdminProfilePage.tsx     # Admin profile + photo upload
│   │   ├── AdminUserManagementPage.tsx # Admin manages all users
│   │   └── NotFoundPage.tsx         # 404 page
│   ├── services/
│   │   └── api.ts                   # All Axios API calls
│   ├── App.tsx                      # Route definitions
│   ├── main.tsx                     # App entry + ThemeProvider
│   └── index.css                    # CSS variables, dark/light themes
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- NexusHR Backend running on `http://localhost:9090`

### Installation

```bash
cd nexus-hr-frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**

---

## Features

### Authentication
- User login, registration (auto-login after register), admin login
- JWT token stored in `localStorage`
- Role-based routing — `USER` and `ADMIN` get different pages and nav

### CRUD Pages
All four tables support full Create, Read, Update, Delete with search:
- **Employees** — name, email, phone, position, department, job location
- **Clients** — name, company, email, phone
- **Departments** — name, description
- **Job Locations** — name, city, country, type (OFFICE / REMOTE / HYBRID)

### Filter & Search Page
- Enable any combination of tables using toggle pills
- Apply filters per table (blank = match all)
- **Default View** — shows each enabled table separately
- **Related Data View** — employee-centric relationship cards linking employee → department → location → clients (requires Employees enabled with at least one other table)

### Profile Pages
- **User Profile** — view account info, edit name/email/password
- **Admin Profile** — view info, edit name/email/password, upload profile photo (stored as Base64 in DB)

### Admin User Management
- View all registered users
- Reset any user's password
- Delete users

### Dark / Light Mode
- Toggle button in sidebar (all pages) and floating button (auth pages)
- Smooth 0.25s CSS transitions on all elements
- Preference saved in `localStorage` as `nexushr-theme`
- CSS variables switch cleanly between both themes

---

## Routing

| Path | Component | Access |
|---|---|---|
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/admin/login` | AdminLoginPage | Public |
| `/` | DashboardPage | USER + ADMIN |
| `/employees` | EmployeePage | USER + ADMIN |
| `/clients` | ClientPage | USER + ADMIN |
| `/departments` | DepartmentPage | USER + ADMIN |
| `/job-locations` | JobLocationPage | USER + ADMIN |
| `/filter` | FilterPage | USER + ADMIN |
| `/profile` | UserProfilePage | USER + ADMIN |
| `/admin` | AdminDashboardPage | ADMIN only |
| `/admin/profile` | AdminProfilePage | ADMIN only |
| `/admin/users` | AdminUserManagementPage | ADMIN only |

---

## Design System

### Colors
| Variable | Dark | Light |
|---|---|---|
| `--accent-cyan` | `#00d4ff` | `#0099cc` |
| `--accent-purple` | `#7c3aed` | `#6d28d9` |
| `--accent-green` | `#10b981` | `#059669` |
| `--accent-orange` | `#f59e0b` | `#d97706` |
| `--accent-red` | `#ef4444` | `#dc2626` |

### Fonts
- **Display / Headings:** Syne (Google Fonts)
- **Body / UI:** DM Sans (Google Fonts)

### Role Colour Coding
- **USER** → Cyan accent throughout
- **ADMIN** → Purple accent throughout

---

## Sample Credentials

| Role | Email | Password |
|---|---|---|
| User | `alice@nexushr.co.in` | `user123` |
| User | `bob@nexushr.co.in` | `user123` |
| Admin | `aniruddha@nexushr.admin.co.in` | `admin123` |
| Admin | `anuskaa@nexushr.admin.co.in` | `admin123` |

---

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## Notes

- Always start the **backend first** before the frontend
- After every backend restart, clear `localStorage` and re-login (H2 in-memory DB resets)
- Profile photos persist for the current backend session only (H2 in-memory)
