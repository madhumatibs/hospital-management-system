# Hospital Management System — Configuration Update

## Scope
The project has been configured to use an embedded, file-based H2 database at runtime instead of requiring a separately installed MySQL server.

## Changes made
- Removed the MySQL Connector/J runtime dependency.
- Changed H2 from test-only to runtime dependency.
- Configured `jdbc:h2:file:./database/hospital_management` for persistent local storage.
- Kept the isolated in-memory H2 test profile.
- Enabled the H2 console for local development at `/h2-console`.
- Updated README, architecture diagram, frontend error text, and `.gitignore` for H2 runtime usage.
- Kept the existing Spring Boot modules, controllers, services, repositories, entities, DTOs, frontend, and tests in place.

## Important retained files
The SQL files under `database/` are legacy MySQL reference scripts. They are not run automatically and should not be executed against H2.

## Verification status
ZIP integrity and static configuration review can be performed on the delivered archive. Maven is not installed in the current execution environment, so Maven compilation, test execution, and Spring Boot startup have **not** been verified here. Run `mvn clean test` and `mvn clean package` in Eclipse or a Maven-enabled terminal before treating the update as runtime-verified.

## Security note
This is a coursework/demo application. Authentication and authorization are not implemented. Do not use real patient data or expose the H2 console publicly.
