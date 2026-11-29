# Hospital Management System (Java 21)

Educational full-stack hospital management application using Spring Boot 3.3.5, Java 21, Spring Data JPA, an embedded H2 database, Bootstrap, and vanilla JavaScript.

## Features
- Dashboard summary and statistics
- CRUD for patients, doctors, departments, appointments, rooms, room allocations, and medical records
- Patient admission/ailment/doctor reports
- Doctor specialization and department filters
- Appointment filters by doctor, patient, and date
- Room availability endpoint
- DTO-based request/response mapping for CRUD and filter endpoints
- Validation, centralized error responses, duplicate checks, and relationship checks in service layer
- Transactional appointment conflict prevention and bed allocation/release rules

## Requirements
- Java JDK 21
- Apache Maven 3.9+ (or Eclipse Maven integration / m2e)
- Eclipse IDE or another Java IDE

**MySQL is not required.** The application uses H2 in embedded file mode. The database is created automatically in `database/hospital_management.mv.db` when the application starts. Data remains saved after the application is stopped and restarted.

## Run in Eclipse
1. Install/configure JDK 21: **Window → Preferences → Java → Installed JREs**.
2. **File → Import → Maven → Existing Maven Projects**.
3. Select this project directory and Finish.
4. Right-click the project → **Maven → Update Project**; allow dependencies to download.
5. Run tests: right-click project → **Run As → Maven test**.
6. Run `HospitalManagementSystemApplication.java` as **Java Application**.
7. Open `http://localhost:8085`.

No MySQL service, MySQL Workbench, database creation, or DB environment variables are needed.

## Run from Windows Command Prompt
From the project root:

```bat
java -version
mvn -version
mvn clean test
mvn clean package
mvn spring-boot:run
```

Then open `http://localhost:8085`.

## Embedded H2 database
- Runtime URL: `jdbc:h2:file:./database/hospital_management;DB_CLOSE_ON_EXIT=FALSE`
- Database username: `sa`
- Database password: blank (local coursework/demo setup)
- Hibernate schema management: `update`
- H2 console: `http://localhost:8085/h2-console`
- H2 console JDBC URL: `jdbc:h2:file:./database/hospital_management;DB_CLOSE_ON_EXIT=FALSE`
- H2 console user: `sa`; password: leave blank

The H2 database file is runtime data and is excluded from Git by `.gitignore`. Back up the `database/hospital_management.mv.db` file if you need to preserve local records. Do not commit real patient information.

## Test database safety
`src/test/resources/application-test.properties` uses an in-memory H2 database named `hospital_test` with `create-drop`. Tests do not modify the persistent runtime database file.

## API base
`http://localhost:8085/api/v1`

| Module | Base endpoint |
|---|---|
| Patients | `/patients` |
| Doctors | `/doctors` |
| Departments | `/departments` |
| Appointments | `/appointments` |
| Rooms | `/rooms` |
| Room Allocations | `/room-allocations` |
| Medical Records | `/medical-records` |
| Reports | `/reports` |

Patient report endpoints:
- `GET /patients/reports/admissions?start=2026-01-01&end=2026-12-31`
- `GET /patients/reports/ailment?ailment=Fever`
- `GET /patients/reports/doctor?doctor=Dr.%20Kumar`
- `GET /patients/reports/doctor-count`

Other filters:
- `GET /doctors/specialization?name=Cardiology`
- `GET /doctors/department/{departmentId}`
- `GET /appointments/doctor/{doctorId}`
- `GET /appointments/patient/{patientId}`
- `GET /appointments/date?date=2026-11-21`
- `GET /rooms/available`
- `GET /medical-records/patient/{patientId}`
- `GET /medical-records/doctor/{doctorId}`
- `GET /reports/dashboard`
- `GET /reports/doctor-statistics`
- `GET /reports/department-statistics`

## Database scripts
The `database/schema.sql`, `database/sample_data.sql`, and `database/relationship_constraints.sql` files are retained as reference artifacts from the earlier MySQL setup. They are MySQL-oriented scripts and are **not automatically executed** by the H2 application. The application creates/updates its schema from the JPA entities. Do not run those MySQL scripts against H2.

## Security limitations — coursework/demo only
- Authentication and authorization are not implemented.
- No role-based access control, user sessions, account lifecycle, or production privacy/security controls.
- API requests can access or modify data without an identity check.
- H2 console is enabled for local development and should not be exposed publicly.
- Do not use real patient data until security and privacy controls are implemented and reviewed.

## Verification status
The source and configuration have been updated for H2 file-based runtime. The ZIP archive and static configuration can be checked, but a Maven build and application startup must still be run in Eclipse or on a machine with Maven and Java 21. Do not consider the project runtime-verified until `mvn clean test` and `mvn clean package` succeed and the application starts at port 8085.
