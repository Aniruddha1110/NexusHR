# NexusHR

> A full-stack HR Management System built with React + TypeScript on the frontend and Spring Boot 4 on the backend. Designed for two roles — **Users (CEOs)** and **Admins (Founders)** — with complete CRUD, JWT authentication, AOP logging, unit tests, and a polished dark/light mode UI.

---

## Project Overview

NexusHR allows organisations to manage their workforce from a single platform. Founders (Admins) have full control over employees, clients, departments, locations, and user accounts. CEOs (Users) can view and interact with HR data and manage their own profile.

---

## Monorepo Structure

```
NexusHR/
├── nexus-hr-frontend/     # React + TypeScript + Vite
├── nexus-hr-backend/      # Spring Boot 4 + H2 + JWT
└── README.md              # This file
```

---

## Quick Start

### 1. Start the Backend

```bash
cd nexus-hr-backend
mvnw clean spring-boot:run
```

Runs at: **http://localhost:9090**

### 2. Start the Frontend

```bash
cd nexus-hr-frontend
npm install
npm run dev
```

Runs at: **http://localhost:5173**

### 3. Login

| Role | URL | Email | Password |
|---|---|---|---|
| User | `/login` | `alice@nexushr.co.in` | `user123` |
| Admin | `/admin/login` | `aniruddha@nexushr.admin.co.in` | `admin123` |

> Always start the backend before the frontend. Re-login is required after every backend restart since H2 is in-memory.

---

## Full Feature List

### Authentication
- User registration with auto-login
- Separate login flows for Users and Admins
- JWT tokens (HS256, 24hr expiry)
- Role-based route protection

### User Features
- Personalised dashboard with greeting by name
- Full CRUD — Employees, Clients, Departments, Job Locations
- Advanced Filter & Search with Default and Related Data views
- Profile page — view and edit name, email, password

### Admin Features
- Everything Users can do, plus:
- Admin dashboard with live counts of all entities
- Admin Profile with photo upload (Base64, session-persistent)
- Manage Users — view all registered users, reset passwords, delete accounts
- Purple-themed UI with FOUNDER/ADMIN badge

### UI/UX
- Dark mode (default) and Light mode toggle
- Smooth 0.25s CSS variable transitions on theme switch
- Preference saved in localStorage
- Role-aware sidebar — cyan for users, purple for admins
- Animated page entries, hover effects, responsive cards

### Backend Quality
- AOP — auto-logs every method entry, exit, execution time, exceptions
- SLF4J loggers in all services — INFO/WARN/ERROR on console, ALL levels to file
- Daily rolling log file — `logs/DailyLogsNexusHr.log`
- 49 JUnit 5 unit tests across 7 service classes using Mockito
- `@Transactional` on read methods to prevent LazyInitializationException

---

## Tech Stack

### Frontend
| | |
|---|---|
| React 18 | UI framework |
| TypeScript 5 | Type safety |
| Vite 5 | Build tool |
| Axios | HTTP client |
| React Router 6 | Routing |

### Backend
| | |
|---|---|
| Spring Boot 4.0.3 | Application framework |
| Spring Security 6.5.9 | Auth & authorisation |
| Spring Data JPA | ORM |
| Hibernate 7.2.4 | JPA implementation |
| H2 2.4.240 | In-memory database |
| JWT (jjwt 0.11.5) | Token auth |
| AspectJ | AOP |
| JUnit 5 + Mockito | Testing |
| Logback | Logging |
| Java 21 | Language |

---

## API Summary

All endpoints are prefixed with `http://localhost:9090/api`

| Category | Endpoints | Auth |
|---|---|---|
| Auth | POST /auth/register, /auth/login, /auth/admin/login | Public |
| Employees | GET/POST /employees, GET/PUT/DELETE /employees/{id} | JWT |
| Clients | GET/POST /clients, GET/PUT/DELETE /clients/{id} | JWT |
| Departments | GET/POST /departments, GET/PUT/DELETE /departments/{id} | JWT |
| Job Locations | GET/POST /job-locations, GET/PUT/DELETE /job-locations/{id} | JWT |
| User Profile | GET/PUT /user/profile | JWT |
| Admin Profile | GET/PUT /admin/profile, PUT /admin/profile/image | Admin JWT |
| Admin Users | GET /admin/users, DELETE /admin/users/{id}, PUT /admin/users/{id}/reset-password | Admin JWT |

---

## Seed Data

The backend automatically seeds all tables on startup via `DataInitializer.java`:

- 3 Users, 3 Admins
- 6 Departments, 8 Job Locations
- 15 Employees, 12 Clients

---

## Logging

```
Console  →  INFO, WARN, ERROR
File     →  ALL levels  →  logs/DailyLogsNexusHr.log
             (rolls daily, 30 days history, 1GB cap)
Error file → WARN + ERROR only → logs/DailyLogsNexusHr-errors.log
```

---

## Testing

```bash
cd nexus-hr-backend

# Run all 49 tests
mvnw test

# Run specific class
mvnw test -Dtest=AuthServiceTest
mvnw test -Dtest=EmployeeServiceTest
mvnw test -Dtest=UserServiceTest
```

| Test Class | Tests |
|---|---|
| AuthServiceTest | 7 |
| EmployeeServiceTest | 8 |
| ClientServiceTest | 6 |
| DepartmentServiceTest | 6 |
| JobLocationServiceTest | 7 |
| UserServiceTest | 9 |
| AdminServiceTest | 6 |
| **Total** | **49** |

---

## Project Highlights

This project was built as a learning exercise covering industry-standard practices:

- **JWT authentication** with Spring Security 6 using `RequestAttributeSecurityContextRepository`
- **Aspect Oriented Programming** — cross-cutting concerns handled cleanly without polluting business logic
- **Unit testing with Mockito** — no real database needed, fast isolated tests
- **Logback configuration** — structured logging with daily rolling files
- **Lazy loading fix** — `@Transactional(readOnly = true)` on service read methods prevents `LazyInitializationException` when mapper accesses related entities
- **Base64 image storage** — profile photos encoded and stored directly in H2 for session persistence
- **Role-based access control** — separate route guards, navbars, and colour themes per role
- **CSS variable theming** — complete dark/light mode with a single `data-theme` attribute toggle

---

## Folder READMEs

- [Frontend README](./nexus-hr-frontend/README.md)
- [Backend README](./nexus-hr-backend/README.md)

---

## Author

Built by **Ishaan** with guidance and collaboration.

> NexusHR — Where HR meets modern full-stack engineering.
