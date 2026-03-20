# NexusHR — Backend

> Spring Boot 4 REST API backend for the NexusHR HR Management System.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Spring Boot | 4.0.3 | Application framework |
| Spring Security | 6.5.9 | Authentication & authorisation |
| Spring Data JPA | latest | Database ORM |
| Hibernate | 7.2.4 | JPA implementation |
| H2 Database | 2.4.240 | In-memory database |
| JWT (jjwt) | 0.11.5 | Token-based auth |
| Lombok | latest | Boilerplate reduction |
| AspectJ | latest | AOP support |
| JUnit 5 | latest | Unit testing |
| Mockito | latest | Mocking framework |
| Logback | latest | Logging |
| Java | 21 | Language |

---

## Project Structure

```
nexus-hr-backend/
└── src/
    ├── main/
    │   ├── java/com/ishaan/nexus_hr_backend/
    │   │   ├── NexusHrBackendApplication.java
    │   │   ├── aop/
    │   │   │   ├── LoggingAspect.java       # Method entry/exit/timing logs
    │   │   │   ├── PerformanceAspect.java   # Slow DB/API warnings
    │   │   │   └── SecurityAspect.java      # Auth & admin audit trail
    │   │   ├── config/
    │   │   │   ├── DataInitializer.java     # Seed data on startup
    │   │   │   ├── JwtUtil.java             # JWT generate & validate
    │   │   │   ├── JwtAuthFilter.java       # JWT request filter
    │   │   │   ├── SecurityConfig.java      # Spring Security config
    │   │   │   └── CorsConfig.java          # CORS configuration
    │   │   ├── controller/
    │   │   │   ├── AuthController.java
    │   │   │   ├── UserController.java
    │   │   │   ├── AdminController.java
    │   │   │   ├── EmployeeController.java
    │   │   │   ├── ClientController.java
    │   │   │   ├── DepartmentController.java
    │   │   │   └── JobLocationController.java
    │   │   ├── dto/
    │   │   │   ├── AuthDTO.java             # Login/Register/Response
    │   │   │   ├── UserDTO.java
    │   │   │   ├── AdminDTO.java
    │   │   │   ├── ProfileUpdateDTO.java    # Shared for user & admin edits
    │   │   │   ├── EmployeeDTO.java
    │   │   │   ├── ClientDTO.java
    │   │   │   ├── DepartmentDTO.java
    │   │   │   └── JobLocationDTO.java
    │   │   ├── entity/
    │   │   │   ├── User.java
    │   │   │   ├── Admin.java               # Has imageBase64 TEXT column
    │   │   │   ├── Employee.java
    │   │   │   ├── Client.java
    │   │   │   ├── Department.java
    │   │   │   └── JobLocation.java
    │   │   ├── mapper/
    │   │   │   ├── UserMapper.java
    │   │   │   ├── AdminMapper.java
    │   │   │   ├── EmployeeMapper.java
    │   │   │   ├── ClientMapper.java
    │   │   │   ├── DepartmentMapper.java
    │   │   │   └── JobLocationMapper.java
    │   │   ├── repository/
    │   │   │   ├── UserRepository.java
    │   │   │   ├── AdminRepository.java
    │   │   │   ├── EmployeeRepository.java
    │   │   │   ├── ClientRepository.java
    │   │   │   ├── DepartmentRepository.java
    │   │   │   └── JobLocationRepository.java
    │   │   └── service/
    │   │       ├── AuthService.java
    │   │       ├── UserService.java
    │   │       ├── AdminService.java
    │   │       ├── EmployeeService.java
    │   │       ├── ClientService.java
    │   │       ├── DepartmentService.java
    │   │       └── JobLocationService.java
    │   └── resources/
    │       ├── application.properties
    │       └── logback-spring.xml
    └── test/
        └── java/com/ishaan/nexus_hr_backend/
            ├── NexusHrBackendApplicationTests.java
            └── service/
                ├── AuthServiceTest.java
                ├── EmployeeServiceTest.java
                ├── ClientServiceTest.java
                ├── DepartmentServiceTest.java
                ├── JobLocationServiceTest.java
                ├── UserServiceTest.java
                └── AdminServiceTest.java
```

---

## Getting Started

### Prerequisites
- Java 21
- Maven (or use the included `mvnw` wrapper)

### Run the Application

```bash
cd nexus-hr-backend
mvnw clean spring-boot:run
```

Server starts at **http://localhost:9090**

H2 Console available at **http://localhost:9090/h2-console**
```
JDBC URL:  jdbc:h2:mem:testdb
Username:  SA
Password:  (leave blank)
```

### Run Tests

```bash
# Run all tests
mvnw test

# Run a specific test class
mvnw test -Dtest=AuthServiceTest

# Run a specific test method
mvnw test -Dtest=AuthServiceTest#login_success
```

---

## API Reference

### Base URL
```
http://localhost:9090/api
```

### Authentication
All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

### Auth Endpoints (Public)

| Method | URL | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user (auto-login) |
| POST | `/api/auth/login` | User login → returns JWT |
| POST | `/api/auth/admin/login` | Admin login → returns JWT |

**Login Request Body:**
```json
{
  "email": "alice@nexushr.co.in",
  "password": "user123"
}
```

**Login Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1...",
  "role": "USER",
  "name": "Alice Johnson",
  "email": "alice@nexushr.co.in"
}
```

---

### Employee Endpoints (Protected)

| Method | URL | Description |
|---|---|---|
| GET | `/api/employees` | Get all employees |
| GET | `/api/employees/{id}` | Get employee by ID |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

---

### Client Endpoints (Protected)

| Method | URL | Description |
|---|---|---|
| GET | `/api/clients` | Get all clients |
| GET | `/api/clients/{id}` | Get client by ID |
| POST | `/api/clients` | Create client |
| PUT | `/api/clients/{id}` | Update client |
| DELETE | `/api/clients/{id}` | Delete client |

---

### Department Endpoints (Protected)

| Method | URL | Description |
|---|---|---|
| GET | `/api/departments` | Get all departments |
| GET | `/api/departments/{id}` | Get department by ID |
| POST | `/api/departments` | Create department |
| PUT | `/api/departments/{id}` | Update department |
| DELETE | `/api/departments/{id}` | Delete department |

---

### Job Location Endpoints (Protected)

| Method | URL | Description |
|---|---|---|
| GET | `/api/job-locations` | Get all locations |
| GET | `/api/job-locations/{id}` | Get location by ID |
| POST | `/api/job-locations` | Create location |
| PUT | `/api/job-locations/{id}` | Update location |
| DELETE | `/api/job-locations/{id}` | Delete location |

---

### User Profile Endpoints (Protected)

| Method | URL | Description |
|---|---|---|
| GET | `/api/user/profile` | Get logged-in user's profile |
| PUT | `/api/user/profile` | Update name, email, password |

---

### Admin Endpoints (ADMIN token only)

| Method | URL | Description |
|---|---|---|
| GET | `/api/admin/profile` | Get admin profile |
| PUT | `/api/admin/profile` | Update admin profile |
| PUT | `/api/admin/profile/image` | Upload profile photo (multipart) |
| GET | `/api/admin/users` | Get all registered users |
| DELETE | `/api/admin/users/{id}` | Delete a user |
| PUT | `/api/admin/users/{id}/reset-password` | Reset user password |

---

## Security

### JWT Configuration
- Algorithm: HS256
- Expiry: 24 hours
- Secret: configured in `JwtUtil.java`

### Route Security
| Route Pattern | Access |
|---|---|
| `/api/auth/**` | Public |
| `/h2-console/**` | Public |
| `/api/admin/**` | ADMIN role only |
| Everything else | Any authenticated user |

---

## AOP (Aspect Oriented Programming)

Three aspects run automatically on every request — no manual logging needed:

### LoggingAspect
- `@Before` — logs method entry with arguments (passwords masked)
- `@AfterReturning` — logs method exit with return value
- `@AfterThrowing` — logs all exceptions with full context
- `@Around` — measures execution time, warns if service method > 500ms

### PerformanceAspect
- Repository (DB) calls — warns if > 200ms
- Controller (API) calls — warns if > 1000ms

### SecurityAspect
- Logs every auth event (login, register)
- Audit trail for all admin controller actions
- Extra WARN for sensitive actions (delete user, reset password)

---

## Logging

Configured via `logback-spring.xml`:

| Destination | Levels | File |
|---|---|---|
| Console | INFO, WARN, ERROR | — |
| File | ALL (TRACE → ERROR) | `logs/DailyLogsNexusHr.log` |
| Error file | WARN, ERROR only | `logs/DailyLogsNexusHr-errors.log` |

Log files roll daily, keeping 30 days history with a 1GB total cap.

---

## Tests

49 unit tests across 7 service classes using JUnit 5 + Mockito:

| Test Class | Tests | Coverage |
|---|---|---|
| `AuthServiceTest` | 7 | Register, login, admin login — happy + sad paths |
| `EmployeeServiceTest` | 8 | Full CRUD with association handling |
| `ClientServiceTest` | 6 | Full CRUD |
| `DepartmentServiceTest` | 6 | Full CRUD |
| `JobLocationServiceTest` | 7 | Full CRUD including REMOTE/HYBRID types |
| `UserServiceTest` | 9 | Profile, password, admin user management |
| `AdminServiceTest` | 6 | Profile, password, Base64 image |

All tests use Mockito — no real database, runs in milliseconds.

---

## Seed Data

`DataInitializer.java` populates the following on every startup:

| Entity | Count |
|---|---|
| Users | 3 |
| Admins | 3 |
| Departments | 6 |
| Job Locations | 8 |
| Employees | 15 |
| Clients | 12 |

### Default Credentials

| Role | Email | Password |
|---|---|---|
| User | `alice@nexushr.co.in` | `user123` |
| User | `bob@nexushr.co.in` | `user123` |
| Admin | `aniruddha@nexushr.admin.co.in` | `admin123` |
| Admin | `anuskaa@nexushr.admin.co.in` | `admin123` |
| Admin | `abhishek@nexushr.admin.co.in` | `admin123` |

---

## Important Notes

- H2 is **in-memory** — all data resets on every backend restart
- Re-login required after every restart
- Profile photos are Base64-encoded and stored in the DB — persist for the session
- The `@Transactional` annotation on `EmployeeService` methods is required to keep the Hibernate session open while lazy-loaded `Department` and `JobLocation` proxies are accessed by the mapper
