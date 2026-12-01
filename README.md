# 🏥 Hospital Management System

## 🌐 Live Demo

🚀 **Deployed Application:**
[Open Hospital Management System](https://hospital-management-system-production-02046410.up.railway.app)

---

## 📌 About the Project

The **Hospital Management System** is an educational full-stack web application developed to simplify and organize hospital operations.

The application provides functionality for managing patient records, doctors, departments, appointments, rooms, room allocations, and medical records. It also includes dashboards, reporting features, filtering options, validation, and database relationship management.

The project uses a layered architecture with Spring Boot, Spring Data JPA, DTO-based request/response mapping, and an embedded H2 database for persistent storage.

---

## ✨ Features

### 📊 Dashboard

- Dashboard summary and statistics
- Hospital management overview
- Doctor and department statistics

### 👥 Patient Management

- Create, view, update, and delete patient records
- Patient admission reports
- Ailment-based reports
- Doctor-based patient reports
- Patient-related record management

### 👨‍⚕️ Doctor Management

- CRUD operations for doctors
- Filter doctors by specialization
- Filter doctors by department

### 🏢 Department Management

- Create and manage departments
- Department-related statistics

### 📅 Appointment Management

- CRUD operations for appointments
- Filter appointments by doctor
- Filter appointments by patient
- Filter appointments by date
- Transactional appointment conflict prevention

### 🛏️ Room Management

- Create and manage hospital rooms
- Check room availability
- Room allocation and release management
- Bed allocation rules

### 🩺 Medical Records

- Create and manage medical records
- Retrieve records by patient
- Retrieve records by doctor

### 🔒 Backend & Data Integrity

- DTO-based request and response mapping
- Input validation
- Centralized error responses
- Duplicate record checks
- Entity relationship validation
- Service-layer business logic
- Transactional operations

---

## 🛠️ Tech Stack

| Technology         | Usage                              |
| ------------------ | ---------------------------------- |
| Java 21            | Programming language               |
| Spring Boot 3.3.5  | Backend application framework      |
| Spring Data JPA    | Database access and ORM            |
| Hibernate          | Persistence and entity management  |
| H2 Database        | Embedded database                  |
| Bootstrap          | Frontend styling and responsive UI |
| Vanilla JavaScript | Frontend interactions              |
| Maven              | Build and dependency management    |
| Git & GitHub       | Version control                    |
| Railway            | Cloud deployment                   |

---

## 🏗️ Application Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[Frontend]
    B --> C[Bootstrap + JavaScript]
    C --> D[REST API]
    D --> E[Spring Boot Controllers]
    E --> F[Service Layer]
    F --> G[Repository Layer]
    G --> H[Spring Data JPA]
    H --> I[H2 Database]
```

### Backend Architecture

The application follows a layered structure:

- **Controller Layer** – Handles HTTP requests and API endpoints.
- **Service Layer** – Contains business logic, validation, and transaction management.
- **Repository Layer** – Handles database operations through Spring Data JPA.
- **DTO Layer** – Maps request and response data.
- **Entity Layer** – Represents database entities and relationships.

---

## 📸 Screenshots

### 🏠 Dashboard



### 👥 Patient Management







### 🏥 Hospital Management Modules









### 📋 Additional Views





> Ensure the screenshots are uploaded into the repository's `screenshots/` folder using the filenames shown above for them to display correctly.

---

## 📂 Project Modules

| Module           | Description                                  |
| ---------------- | -------------------------------------------- |
| Patients         | Patient records and patient reports          |
| Doctors          | Doctor management and specialization filters |
| Departments      | Hospital department management               |
| Appointments     | Appointment scheduling and filtering         |
| Rooms            | Room management and availability             |
| Room Allocations | Bed allocation and release                   |
| Medical Records  | Patient medical information                  |
| Reports          | Dashboard and statistics                     |

---

## ⚙️ Requirements

Make sure you have the following installed:

- Java JDK 21
- Apache Maven 3.9+ (or Eclipse Maven integration / m2e)
- Eclipse IDE or any Java IDE

> **MySQL is not required.** This application uses an embedded H2 database.

---

## 🚀 Getting Started

### 1️⃣ Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2️⃣ Navigate to the Project Folder

```bash
cd Hospital-Management-System
```

### 3️⃣ Build the Project

```bash
mvn clean install
```

### 4️⃣ Run the Application

```bash
mvn spring-boot:run
```

### 5️⃣ Open in Browser

Visit:

[http://localhost:8085](http://localhost:8085)

---

## 🗄️ Database Configuration

The application uses an **embedded H2 database in file mode**.

The database is automatically created when the application starts.

### Database Details

| Configuration | Value                                                                |
| ------------- | -------------------------------------------------------------------- |
| Database      | H2                                                                   |
| Mode          | Embedded file mode                                                   |
| JDBC URL      | `jdbc:h2:file:./database/hospital_management;DB_CLOSE_ON_EXIT=FALSE` |
| Username      | `sa`                                                                 |
| Password      | Blank (local coursework/demo setup)                                  |
| Hibernate DDL | `update`                                                             |
| Database File | `database/hospital_management.mv.db`                                 |

### Database Persistence

- Data is stored locally in the `database/` directory.
- Database records persist after application restarts.
- MySQL installation is not required.
- The database file is excluded from Git through `.gitignore`.

### H2 Database Console

Access the H2 Console:

[http://localhost:8085/h2-console](http://localhost:8085/h2-console)

Use the following settings:

| Field     | Value                                                                |
| --------- | -------------------------------------------------------------------- |
| JDBC URL  | `jdbc:h2:file:./database/hospital_management;DB_CLOSE_ON_EXIT=FALSE` |
| User Name | `sa`                                                                 |
| Password  | Leave blank                                                          |

> Back up the `database/hospital_management.mv.db` file if you need to preserve local records. Never commit real patient information or sensitive data.

---

## 🧪 Test Database Safety

The project uses a separate test database configuration.

- **Test database:** In-memory H2
- **Database name:** `hospital_test`
- **Schema strategy:** `create-drop`
- **Configuration file:** `src/test/resources/application-test.properties`

Tests use an in-memory database and do not modify the persistent runtime database file.

---

## 🔗 REST API

### API Base URL

```text
http://localhost:8085/api/v1
```

### API Modules

| Module           | Base Endpoint       |
| ---------------- | ------------------- |
| Patients         | `/patients`         |
| Doctors          | `/doctors`          |
| Departments      | `/departments`      |
| Appointments     | `/appointments`     |
| Rooms            | `/rooms`            |
| Room Allocations | `/room-allocations` |
| Medical Records  | `/medical-records`  |
| Reports          | `/reports`          |

---

## 📊 API Endpoints

### 👥 Patients

| Method | Endpoint         | Description       |
| ------ | ---------------- | ----------------- |
| GET    | `/patients`      | Retrieve patients |
| POST   | `/patients`      | Add a patient     |
| PUT    | `/patients/{id}` | Update patient    |
| DELETE | `/patients/{id}` | Delete patient    |

### 📋 Patient Reports

| Method | Endpoint                                                       | Description                    |
| ------ | -------------------------------------------------------------- | ------------------------------ |
| GET    | `/patients/reports/admissions?start=2026-01-01&end=2026-12-31` | Admission report by date range |
| GET    | `/patients/reports/ailment?ailment=Fever`                      | Ailment-based report           |
| GET    | `/patients/reports/doctor?doctor=Dr.%20Kumar`                  | Doctor-based patient report    |
| GET    | `/patients/reports/doctor-count`                               | Doctor patient count           |

### 👨‍⚕️ Doctors

| Method | Endpoint                                  | Description              |
| ------ | ----------------------------------------- | ------------------------ |
| GET    | `/doctors`                                | Retrieve doctors         |
| POST   | `/doctors`                                | Add a doctor             |
| PUT    | `/doctors/{id}`                           | Update doctor            |
| DELETE | `/doctors/{id}`                           | Delete doctor            |
| GET    | `/doctors/specialization?name=Cardiology` | Filter by specialization |
| GET    | `/doctors/department/{departmentId}`      | Filter by department     |

### 🏢 Departments

| Method | Endpoint            | Description          |
| ------ | ------------------- | -------------------- |
| GET    | `/departments`      | Retrieve departments |
| POST   | `/departments`      | Add department       |
| PUT    | `/departments/{id}` | Update department    |
| DELETE | `/departments/{id}` | Delete department    |

### 📅 Appointments

| Method | Endpoint                             | Description           |
| ------ | ------------------------------------ | --------------------- |
| GET    | `/appointments`                      | Retrieve appointments |
| POST   | `/appointments`                      | Create appointment    |
| PUT    | `/appointments/{id}`                 | Update appointment    |
| DELETE | `/appointments/{id}`                 | Delete appointment    |
| GET    | `/appointments/doctor/{doctorId}`    | Filter by doctor      |
| GET    | `/appointments/patient/{patientId}`  | Filter by patient     |
| GET    | `/appointments/date?date=2026-11-21` | Filter by date        |

### 🛏️ Rooms

| Method | Endpoint           | Description              |
| ------ | ------------------ | ------------------------ |
| GET    | `/rooms`           | Retrieve rooms           |
| POST   | `/rooms`           | Add room                 |
| PUT    | `/rooms/{id}`      | Update room              |
| DELETE | `/rooms/{id}`      | Delete room              |
| GET    | `/rooms/available` | Retrieve available rooms |

### 🏨 Room Allocations

| Method | Endpoint                 | Description               |
| ------ | ------------------------ | ------------------------- |
| GET    | `/room-allocations`      | Retrieve room allocations |
| POST   | `/room-allocations`      | Allocate a room           |
| PUT    | `/room-allocations/{id}` | Update allocation         |
| DELETE | `/room-allocations/{id}` | Release/delete allocation |

### 🩺 Medical Records

| Method | Endpoint                               | Description              |
| ------ | -------------------------------------- | ------------------------ |
| GET    | `/medical-records`                     | Retrieve medical records |
| POST   | `/medical-records`                     | Create medical record    |
| PUT    | `/medical-records/{id}`                | Update medical record    |
| DELETE | `/medical-records/{id}`                | Delete medical record    |
| GET    | `/medical-records/patient/{patientId}` | Retrieve by patient      |
| GET    | `/medical-records/doctor/{doctorId}`   | Retrieve by doctor       |

### 📈 Reports

| Method | Endpoint                         | Description           |
| ------ | -------------------------------- | --------------------- |
| GET    | `/reports/dashboard`             | Dashboard report      |
| GET    | `/reports/doctor-statistics`     | Doctor statistics     |
| GET    | `/reports/department-statistics` | Department statistics |

---

## 🔐 Validation & Business Rules

The application includes several data integrity and business logic protections:

- Input validation
- Centralized error handling and responses
- Duplicate record prevention
- Relationship validation
- Appointment conflict prevention
- Transactional appointment operations
- Room allocation and release rules
- Service-layer business logic validation

---

## ☁️ Deployment

The application is deployed using **Railway**.

### Production URL

🚀 [Hospital Management System – Live Application](https://hospital-management-system-production-02046410.up.railway.app)

---

## 🎯 Learning Outcomes

Through this project, I practiced:

- Java backend development
- Spring Boot application development
- REST API design
- CRUD operations
- Spring Data JPA
- Database persistence with H2
- DTO-based data mapping
- Service-layer validation
- Transaction management
- Frontend integration
- Git and GitHub version control
- Cloud deployment using Railway

---

## 🔮 Future Enhancements

- 🔐 Authentication and role-based access control
- 🩺 Advanced doctor scheduling
- 📅 Improved appointment calendar
- 🧾 Billing and payment management
- 📈 More detailed analytics and reports
- 🔔 Notifications and reminders
- 🧑‍💼 Admin and staff roles

---
<img width="1887" height="916" alt="image" src="https://github.com/user-attachments/assets/272101ee-eb44-457b-8d6e-6d4914902b78" />
<img width="1917" height="913" alt="image" src="https://github.com/user-attachments/assets/37498241-35c4-449d-9169-c17f252502bd" />
<img width="1912" height="912" alt="image" src="https://github.com/user-attachments/assets/9d82354d-f96e-4477-9a68-1ee6f9081f3f" />
<img width="1101" height="743" alt="image" src="https://github.com/user-attachments/assets/67969978-c080-4bdf-9853-7e91bfb79cdc" />
<img width="1911" height="963" alt="image" src="https://github.com/user-attachments/assets/6eaa7d3c-eabb-4f3a-8ec5-b5016ef09af4" />
<img width="1092" height="696" alt="image" src="https://github.com/user-attachments/assets/c8bd2a72-c820-4358-a7ca-bc8eb598f611" />
<img width="1027" height="586" alt="image" src="https://github.com/user-attachments/assets/fa566621-6f72-4691-a951-ecba7c556f1e" />
<img width="1092" height="668" alt="image" src="https://github.com/user-attachments/assets/a5caaef3-8360-4195-86c1-4c5844fcbe53" />
<img width="1593" height="916" alt="image" src="https://github.com/user-attachments/assets/4a65c5b1-7108-4fd4-b1ce-1b9272aa0fbc" />
<img width="1917" height="918" alt="image" src="https://github.com/user-attachments/assets/9f1e2528-6d35-4b98-bc36-0c6860049f99" />


## 👩‍💻 Author

**Madhumati B S**

Computer Science & Engineering Student

[GitHub Profile](https://github.com/MadhumatiBS)

---

\<p align="center">   Built with ❤️ using Java and Spring Boot \</p>

\<p align="center">   ⭐ If you find this project interesting, feel free to star the repository! \</p>
