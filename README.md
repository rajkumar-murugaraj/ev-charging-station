# EV Charging Station Platform

A full-stack EV Charging Station management platform built with **Spring Boot** and **React + TypeScript**, featuring AI-powered recommendations, real-time updates, and dynamic pricing.

## Tech Stack

### Backend
- **Java 17** + **Spring Boot 3**
- **Spring Security** with JWT authentication
- **Spring Data JPA** + **MySQL** + **Flyway** migrations
- **Spring AI** (OpenAI GPT-4o) for chatbot, demand forecasting, route planning
- **WebSocket** (STOMP) for real-time slot updates
- **Razorpay** payment integration
- **Spring Mail** for email notifications
- **Caffeine** cache

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **TailwindCSS** for styling with dark mode support
- **React Router v7** with lazy-loaded routes
- **TanStack React Query** for data fetching
- **Zustand** for state management
- **Recharts** for data visualization
- **Leaflet** for interactive maps
- **Headless UI** for accessible components
- **react-i18next** for internationalization

## Features

### For EV Drivers (Users)
- Search & discover charging stations with real-time availability
- Interactive map with nearby stations and geolocation
- Book charging slots with dynamic pricing
- Real-time charging session monitoring with battery progress
- AI-powered route planner with charging stops
- Battery health analysis and tips
- Vehicle fleet management
- Favorites with slot availability notifications
- Waitlist with auto-notification when slots open
- Loyalty rewards program (Bronze/Silver/Gold/Platinum tiers)
- AI chatbot assistant with persistent chat history

### For Station Owners
- Station creation with interactive map picker and reverse geocoding
- Slot management with charger types (AC Slow/Fast, DC Fast)
- Revenue dashboard with daily breakdown charts
- Booking calendar view
- Station analytics (utilization, peak hours, AI growth insights)
- Maintenance ticket management
- Dynamic pricing engine

### For Admins
- Platform-wide analytics and KPIs
- User management
- Audit log with filtering
- API rate limiting configuration

### Platform Features
- JWT authentication with refresh tokens
- Google OAuth2 social login
- Role-based access control (User, Station Owner, Admin)
- Real-time WebSocket slot status updates
- Email notifications for bookings, payments, and alerts
- Razorpay payment gateway integration
- CSV/PDF export for bookings and invoices
- Dark mode with system preference detection
- Multi-language support (English, Hindi, Tamil)
- PWA support (installable, offline-capable)
- Responsive design for mobile and desktop

## Prerequisites

- **Java 17+**
- **Node.js 18+**
- **MySQL 8.0+**
- **Maven 3.8+**

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/rajkumar-murugaraj/ev-charging-station.git
cd ev-charging-station
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
# Database
DB_URL=jdbc:mysql://localhost:3306/ev_charging_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your-256-bit-secret-key-here

# OpenAI (optional - AI features)
OPENAI_API_KEY=sk-your-openai-key

# Razorpay (optional - payments)
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# Email (optional)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
NOTIFICATION_EMAIL_ENABLED=true

# Google OAuth2 (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3. Start the backend

```bash
./mvnw spring-boot:run
```

The API server starts at `http://localhost:8080`

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts at `http://localhost:5173`

## API Documentation

Swagger UI is available at: `http://localhost:8080/swagger-ui.html`

## Project Structure

```
ev-charging-station/
├── src/main/java/com/evcharging/
│   ├── ai/                    # AI services (chatbot, demand, pricing, route, battery)
│   ├── config/                # Security, WebSocket, Rate limiting, Swagger
│   ├── controller/            # REST controllers (18 controllers, 70+ endpoints)
│   ├── dto/                   # Request/Response DTOs
│   ├── entity/                # JPA entities (26 entities)
│   ├── event/                 # Spring events (booking events)
│   ├── exception/             # Global exception handling
│   ├── repository/            # Spring Data repositories
│   ├── security/              # JWT filter, service, entry point
│   └── service/               # Business logic services
├── src/main/resources/
│   ├── application.yml        # Configuration
│   └── db/migration/          # Flyway SQL migrations
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios API clients
│   │   ├── components/        # Reusable UI components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── pages/             # Page components (32 pages)
│   │   ├── stores/            # Zustand stores
│   │   └── types/             # TypeScript types
│   └── public/                # Static assets
├── Dockerfile                 # Docker containerization
└── docker-compose.yml         # Docker Compose for full stack
```

## Docker

```bash
docker-compose up -d
```

This starts MySQL, the Spring Boot backend, and serves the frontend.

## Default Accounts (Development)

| Role           | Email              | Password  |
|----------------|--------------------|-----------|
| Admin          | admin@ev.com       | admin123  |
| Station Owner  | owner@ev.com       | owner123  |
| User           | user@ev.com        | user123   |

## License

This project is for educational purposes.
