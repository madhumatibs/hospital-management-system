# 🏥 Hospital Management System

A full-stack Hospital Management System developed using **Java 21, Spring Boot 3.3.5, Spring Data JPA, H2 Database, Bootstrap, HTML, CSS, and JavaScript**.

This application simplifies hospital operations by managing patients, doctors, departments, appointments, rooms, room allocations, and medical records through a centralized web-based platform.

## 📌 Project Overview

The Hospital Management System is designed to digitize and simplify everyday hospital administration. It provides CRUD operations, filtering, reporting, validation, and dashboard statistics to improve data management and operational efficiency.

## ✨ Features

- Dashboard summary and statistics.
- Patient management (Add, View, Update, Delete).
- Doctor management and specialization filters.
- Department management.
- Appointment scheduling and management.
- Hospital room management and availability.
- Patient room and bed allocation and release.
- Medical records management.
- Patient admission, ailment, and doctor reports.
- Appointment filtering by doctor, patient, and date.
- Doctor and department statistics.
- DTO-based request and response mapping.
- Input validation and duplicate checks.
- Centralized exception handling and error responses.
- Transactional appointment conflict prevention.
- Bed allocation and release rules.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Java 21 | Backend programming |
| Spring Boot 3.3.5 | Backend framework |
| Spring Data JPA | Database operations |
| Hibernate | ORM implementation |
| H2 Database | Embedded persistent database |
| HTML5 | Web page structure |
| CSS3 | Styling |
| Bootstrap | Responsive user interface |
| JavaScript | Frontend functionality and API communication |
| Maven | Dependency management and build automation |
| Eclipse IDE | Development environment |
| JUnit | Application testing |

## 🏗️ Application Architecture

The application follows a layered architecture:

1. **Presentation Layer:** HTML, CSS, Bootstrap, and JavaScript.
2. **Controller Layer:** Handles HTTP requests and REST API endpoints.
3. **Service Layer:** Implements business logic, validation, and transaction management.
4. **Repository Layer:** Performs database operations using Spring Data JPA.
5. **Database Layer:** Stores application data in the H2 database.

## 📂 Project Modules

| Module | Description |
|---|---|
| Dashboard | Displays hospital statistics |
| Patients | Manages patient information |
| Doctors | Manages doctors and specializations |
| Departments | Manages hospital departments |
| Appointments | Handles appointment scheduling |
| Rooms | Manages hospital rooms |
| Room Allocations | Handles bed allocation and release |
| Medical Records | Stores patient medical records |
| Reports | Generates hospital reports |

## ⚙️ Requirements

- Java Development Kit (JDK) 21
- Apache Maven 3.9 or later
- Eclipse IDE or another Java IDE

**Note:** MySQL installation is not required. The application uses an embedded H2 database.

## 🚀 How to Run the Project

### Method 1: Using Eclipse IDE

1. Open Eclipse IDE.
2. Import the project as an Existing Maven Project.
3. Right-click the project.
4. Select **Maven → Update Project**.
5. Wait for Maven dependencies to download.
6. Run tests using **Run As → Maven test**.
7. Open `HospitalManagementSystemApplication.java`.
8. Right-click and select **Run As → Java Application**.
9. Open your browser and visit:

```text
http://localhost:8085
```

### Method 2: Using Command Prompt

Open Command Prompt in the project root directory and execute:

```bash
java -version
mvn -version
mvn clean test
mvn clean package
mvn spring-boot:run
```

Open:

```text
http://localhost:8085
```

## 🗄️ Database Configuration

The application uses an embedded H2 database in file mode.

| Configuration | Value |
|---|---|
| Database | H2 |
| Database Mode | File-based |
| Database Name | hospital_management |
| Username | sa |
| Password | Blank |
| Hibernate DDL | update |

**Database URL:**

```properties
jdbc:h2:file:./database/hospital_management;DB_CLOSE_ON_EXIT=FALSE
```

The database file is automatically created when the application starts. Application data remains saved even after stopping and restarting the application.

### H2 Database Console

```text
http://localhost:8085/h2-console
```

Connection details:

```text
JDBC URL: jdbc:h2:file:./database/hospital_management;DB_CLOSE_ON_EXIT=FALSE
Username: sa
Password: (leave blank)
```

The database file is excluded from Git using `.gitignore`. Back up the database file to preserve local records. Do not commit real patient information.

## 🔌 REST API Endpoints

**Base URL:**

```text
http://localhost:8085/api/v1
```

| Module | Endpoint |
|---|---|
| Patients | `/patients` |
| Doctors | `/doctors` |
| Departments | `/departments` |
| Appointments | `/appointments` |
| Rooms | `/rooms` |
| Room Allocations | `/room-allocations` |
| Medical Records | `/medical-records` |
| Reports | `/reports` |

### Patient Report Endpoints

```http
GET /patients/reports/admissions?start=2026-01-01&end=2026-12-31
GET /patients/reports/ailment?ailment=Fever
GET /patients/reports/doctor?doctor=Dr.%20Kumar
GET /patients/reports/doctor-count
```

### Doctor Filter Endpoints

```http
GET /doctors/specialization?name=Cardiology
GET /doctors/department/{departmentId}
```

### Appointment Filter Endpoints

```http
GET /appointments/doctor/{doctorId}
GET /appointments/patient/{patientId}
GET /appointments/date?date=2026-11-21
```

### Other Endpoints

```http
GET /rooms/available
GET /medical-records/patient/{patientId}
GET /medical-records/doctor/{doctorId}
GET /reports/dashboard
GET /reports/doctor-statistics
GET /reports/department-statistics
```

## 📸 Application Screenshots

### 1. Dashboard

Displays hospital statistics, summary cards, and overall hospital information.

![Dashboard](https://github.com/user-attachments/assets/272101ee-eb44-457b-8d6e-6d4914902b78)

### 2. Patient Management

Manage patient information, including adding, viewing, updating, and deleting patient records.

![Patient Management](https://github.com/user-attachments/assets/37498241-35c4-449d-9169-c17f252502bd)

### 3. Doctor Management

Manage doctor details, specializations, and department assignments.

![Doctor Management](https://github.com/user-attachments/assets/9d82354d-f96e-4477-9a68-1ee6f9081f3f)

### 4. Department Management

Manage hospital departments and their information.

![Department Management](https://github.com/user-attachments/assets/67969978-c080-4bdf-9853-7e91bfb79cdc)

### 5. Appointment Management

Schedule and manage patient appointments with doctors.

![Appointment Management](https://github.com/user-attachments/assets/6eaa7d3c-eabb-4f3a-8ec5-b5016ef09af4)

### 6. Room Management

Manage hospital rooms and monitor room availability.

![Room Management](https://github.com/user-attachments/assets/c8bd2a72-c820-4358-a7ca-bc8eb598f611)

### 7. Room Allocation

Manage patient bed allocation and release operations.

![Room Allocation](https://github.com/user-attachments/assets/fa566621-6f72-4691-a951-ecba7c556f1e)

### 8. Medical Records

Maintain and access patient medical records.

![Medical Records](https://github.com/user-attachments/assets/a5caaef3-8360-4195-86c1-4c5844fcbe53)

### 9. Reports

Generate hospital reports and view statistical information.

![Reports](https://github.com/user-attachments/assets/4a65c5b1-7108-4fd4-b1ce-1b9272aa0fbc)

### 10. H2 Database Console

View database tables and stored application records using the H2 Database Console.

![H2 Database Console](https://github.com/user-attachments/assets/9f1e2528-6d35-4b98-bc36-0c6860049f99)

## 🧪 Testing

The project includes automated tests to verify application functionality.

Run tests using:

```bash
mvn clean test
```

The test environment uses a separate in-memory H2 database named `hospital_test` with `create-drop` configuration.

This ensures that automated tests do not modify the persistent application database.

## 🔒 Data Integrity and Validation

The application includes:

- Input validation.
- Duplicate record checks.
- Entity relationship validation.
- Centralized exception handling.
- Transactional appointment conflict prevention.
- Bed allocation and release rules.

These features help maintain data consistency and prevent invalid operations.

## 🎯 Learning Outcomes

Through this project, we gained practical experience in:

- Java backend development.
- Spring Boot application development.
- REST API development and integration.
- Database management using H2.
- Object Relational Mapping using JPA and Hibernate.
- Frontend and backend integration.
- CRUD operations.
- Exception handling and validation.
- Transaction management.
- Maven project management.
- Software testing.

## 👩‍💻 Project Information

| Detail | Information |
|---|---|
| Project Name | Hospital Management System |
| Project Type | Full-Stack Web Application |
| Programming Language | Java 21 |
| Framework | Spring Boot 3.3.5 |
| Database | H2 Embedded Database |
| Frontend | HTML, CSS, Bootstrap, JavaScript |
| Backend | Spring Boot, Spring Data JPA |
| Build Tool | Maven |
| IDE | Eclipse |

---

**Developed as an academic mini project to demonstrate practical knowledge of Java full-stack development, REST APIs, and database management.**
