# Test Report — Runtime Database Configuration

## Static checks
- Main application properties now point to file-based H2.
- H2 dependency is available at runtime.
- MySQL Connector/J is no longer a runtime dependency.
- Test profile remains isolated on in-memory H2 with `create-drop`.
- Existing test source files are retained.

## Runtime checks pending
The current environment does not have Maven installed. Therefore, the following have not been run here:

```bat
mvn clean test
mvn clean package
mvn spring-boot:run
```

Run these commands on the user's Java 21/Maven-enabled Eclipse setup. Confirm that the app starts on port 8085, that the dashboard loads, and that create/read/update/delete operations work for each module.
