# HerCycle — Women's Menstrual Health & Period Tracking Application

HerCycle is a full-stack menstrual health and period tracking application built with **Spring Boot 3 (Java 17)**, **PostgreSQL**, **Spring Security + JWT + Google OAuth2**, and **React + Tailwind CSS + Recharts**.

> **Disclaimer:** Cycle predictions are statistical estimates based on your recorded history and are not a medical diagnosis or guaranteed dates.

---

## Project Structure

```text
D:\Piru\
├── backend/                  # Spring Boot 3.3.5 REST API (Java 17, Maven)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/hercycle/
│       │   ├── config/       # OpenAPI / Swagger configuration
│       │   ├── controller/   # REST controllers (Auth, User, Period, Symptom, Search, Analytics, Calendar, Dashboard)
│       │   ├── dto/          # Java 17 record DTOs
│       │   ├── entity/       # JPA entities (User, PeriodRecord, DailySymptomRecord, CycleHistory)
│       │   ├── exception/    # Global exception handler & custom exceptions
│       │   ├── repository/   # Spring Data JPA repositories & Specifications
│       │   ├── security/     # JWT provider, filter, UserDetailsService, OAuth2 handler, SecurityConfig
│       │   └── service/      # Business logic services
│       └── main/resources/
│           └── application.properties
├── database/
│   └── hercycle_schema.sql   # Complete PostgreSQL schema script (manual execution)
└── frontend/                 # React + Vite + Tailwind CSS + Recharts SPA
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/       # Layout, ConfirmModal
        ├── context/          # AuthContext
        ├── pages/            # Login, Register, ForgotPassword, Dashboard, Periods, Symptoms, Calendar, Search, Analytics, Profile
        ├── services/         # Axios API client
        └── utils/            # Constants & formatters
```

---

## Database Setup (Manual)

- **Database Name:** `hercycle_db`
- **SQL Script:** [hercycle_schema.sql](file:///D:/Piru/database/hercycle_schema.sql)
- **Spring Boot Configuration:** [application.properties](file:///D:/Piru/backend/src/main/resources/application.properties) (`spring.jpa.hibernate.ddl-auto=validate`)

---

## Google OAuth 2.0 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create/select a project.
2. Navigate to **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID** (Application type: **Web application**).
3. Add Authorized JavaScript origins:
   - `http://localhost:5173`
4. Add Authorized redirect URIs:
   - `http://localhost:8080/login/oauth2/code/google`
5. Set your credentials in `backend/src/main/resources/application.properties` (or environment variables `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and in `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`).

---

## Running the Application

### 1. Backend
Update `spring.datasource.username` and `spring.datasource.password` in `backend/src/main/resources/application.properties`, then run:
```powershell
cd D:\Piru\backend
mvn spring-boot:run
```
Swagger UI: `http://localhost:8080/swagger-ui.html`

### 2. Frontend
```powershell
cd D:\Piru\frontend
npm install
npm run dev
```
App URL: `http://localhost:5173`

---

## Testing

Backend integration tests (uses H2 in PostgreSQL mode so no live DB is modified):
```powershell
cd D:\Piru\backend
mvn test
```

Frontend production build check:
```powershell
cd D:\Piru\frontend
npm run build
```
