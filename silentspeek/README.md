# SilentSpeak – Hand Gesture to Voice Conversion

SilentSpeak is a modern, 3D-interactive, cyber-themed full-stack AI web application designed as an assistive communication portal. It tracks hand coordinates using a webcam feed in real-time, decodes gestures using a mathematical classifier, and converts them to vocal announcements while preserving logs in a secure Java Spring Boot and MySQL backend database.

---

## 🌟 Tech Stack Overview

- **Frontend**: HTML5, CSS3 (Glassmorphism & animations), JavaScript (Vanilla ES6)
- **3D & Graphics**: Three.js (Procedural 3D hand tracking mouse moves), GSAP (Transitions & scaling), AOS (Scroll animations)
- **AI Engine**: MediaPipe Hands (Real-time hand landmarks tracker via browser WASM), Web Speech API (Vocal translation engine)
- **Backend API**: Java 25 + Spring Boot 3.2.x (REST controllers, JPA Hibernate entities, Spring Security + JWT authentication)
- **Database**: MySQL 8.x

---

## 📂 Project Folder Structure

```text
silentspeek/
├── database/
│   └── schema.sql              # MySQL schema creation script & seed data
├── backend/
│   ├── src/main/java/com/silentspeek/
│   │   ├── config/             # Spring Security & JWT Filter config
│   │   ├── controller/         # REST API endpoint mapping controllers
│   │   ├── model/              # Hibernate mappings (User, Gesture, Log, etc.)
│   │   ├── repository/         # JPA database queries mapping layers
│   │   ├── security/           # Token generation provider (JWT utilities)
│   │   └── service/            # Business validation operations service logic
│   ├── src/main/resources/
│   │   └── application.properties # Database endpoints & secret configurations
│   └── pom.xml                 # Maven build dependencies
└── frontend/
    ├── index.html              # Main application single page entry point
    ├── css/                    # Custom style libraries (style, glassmorphism, animations)
    └── js/                     # Component scripts (API calls, 3D hand, TTS, AI logic, UI rendering)
```

---

## 🚀 Setup & Launch Instructions

Follow these step-by-step instructions to get the full-stack system up and running on your local machine:

### 1. Database Setup (MySQL)
1. Start your local MySQL Server.
2. Log into the MySQL command line or a GUI tool (like MySQL Workbench or phpMyAdmin).
3. Execute the SQL script in `database/schema.sql` to initialize the database and seed the default gestures:
   ```sql
   SOURCE database/schema.sql;
   ```
   *Note: This creates the database `silentspeek_db` and seeds the default administrator account (`admin` / `admin123`).*

### 2. Backend Server Setup (Spring Boot)
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Open `src/main/resources/application.properties` and check the MySQL credentials:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=root
   ```
   *Update `root` to match your local MySQL username and password.*
3. Run the Spring Boot application using Maven:
   ```bash
   mvnw spring-boot:run
   ```
   The backend server will launch and run on `http://localhost:8080`.

### 3. Frontend Portal Launch
Because the application uses native browser webcam access and connects to a REST API:
1. Host the `frontend/` directory using any local web server to avoid CORS file errors:
   - **VS Code**: Install and click **"Go Live"** using the **Live Server** extension.
   - **Python**: Run `python -m http.server 5500` inside the `frontend/` folder.
   - **Node.js**: Run `npx http-server -p 5500` inside the `frontend/` folder.
2. Open your web browser and navigate to the local hosted URL (e.g. `http://localhost:5500` or `http://127.0.0.1:5500`).

---

## 🔒 Hashed Credentials Seeded

- **Administrator Login**:
  - **Username**: `admin`
  - **Password**: `admin123`
- **Guest Access**:
  - Allows camera testing and gesture speech outputs without logging in.

---

## ⚙️ Supported Gestures Mapping

1. **Open Palm** ➡️ Speaks **"Hello / Stop"**
2. **Closed Fist** ➡️ Speaks **"Yes / Confirm"**
3. **Thumbs Up** ➡️ Speaks **"Like / Agree"**
4. **Thumbs Down** ➡️ Speaks **"Dislike / Disagree"**
5. **Peace Sign** ➡️ Speaks **"Peace / Victory"**
6. **OK Sign** ➡️ Speaks **"OK / Correct"**
7. **Index Pointing** ➡️ Speaks **"Point / Look"**
8. **Rock On** ➡️ Speaks **"Rock / Energy"**
