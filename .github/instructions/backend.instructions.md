---
applyTo: "**/*.java"
---

# Backend instructions

## Module and package structure

- Backend modules are independent Maven projects: `api-gateway`, `jwt-security`, `content-service`, and `subscription-service`. Use the matching module's Maven wrapper and Java 21 toolchain.
- In the Spring MVC services, follow existing package boundaries: `controller`, `dto`, `mapper`, `model`, `repository`, `security`, `service`, and service-specific `config`, `exception`, and `service/impl` packages.
- Keep controllers thin: validate/bind HTTP input, call a service, and return DTOs. Keep persistence/domain work in services and repositories.
- Keep DTOs separate from JPA entities and convert with the existing mapper pattern. Do not expose entities as public API responses.

## Security and token flow

- Auth issuance and refresh live in `jwt-security`; content and subscription services each validate bearer JWTs in their own stateless `JwtAuthenticationFilter`.
- The expected request header for authenticated service calls is `Authorization: Bearer <access-token>`. Filters extract `userId` and `role` claims and create authorities from the role claim.
- Keep authorization rules in each service's `SecurityConfig`, using the established authority strings `ROLE_ADMIN` and `ROLE_AUDIENCE`. Do not assume the gateway validates tokens or has a security filter.
- Auth endpoints are routed through the gateway. The refresh token is returned as an HttpOnly cookie; do not put it in a DTO response or log it.
- If changing role mapping, claim names, filters, or public endpoint rules, update the affected service tests and API documentation. Be aware that the auth config declares logout matchers twice and should be clarified before changing logout behavior.

## Kafka

- `category-events` is the only topic currently present. `content-service` publishes `CategoryEvent` keyed by category ID; `subscription-service` consumes it in `subscription-service-group`.
- Preserve the payload fields `id`, `title`, `slug`, and `eventType`, where event types are `UPSERT` and `DELETE`.
- Producer serialization uses Jackson JSON. The consumer uses Jackson JSON deserialization and defaults to `com.aviator.subscription_service.dto.CategoryEvent`; trusted packages are currently configured as `*`.
- No custom retry policy, error handler, or dead-letter topic is configured. When adding event handling, define observable failure/retry behavior and tests; do not swallow deserialization, persistence, or publishing errors.

## PostgreSQL, JPA, and schema evolution

- The auth, content, and subscription modules own separate PostgreSQL databases (`auth_db`, `content_db`, and `subscription_db`). Do not access another service's tables directly; use the existing Kafka category mirror for cross-service category state.
- Follow existing JPA entity/repository conventions and transaction boundaries. Preserve database column/table names and composite IDs unless a migration is deliberately designed.
- No Flyway/Liquibase dependency/configuration or SQL migration files were found. Resource defaults set Hibernate DDL mode to `validate`; Compose overrides it to `update`. Do not describe `update` as a versioned migration system.
- Keep API validation on DTOs (`@Valid`/`@Validated`) and maintain the service-specific exception handling contract in `@ControllerAdvice`.

## Commands and tests

From the relevant module directory:

```sh
./mvnw test
./mvnw package
./mvnw spring-boot:run
```

Use the module's existing tests and add focused tests for changed controller, security, service, persistence, or Kafka behavior.
