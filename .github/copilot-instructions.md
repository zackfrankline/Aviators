# Aviators workspace instructions

## Architecture

Aviators is a multi-project workspace with a Next.js/React App Router frontend, a Spring Cloud Gateway, and three independently built Spring Boot services:

- `jwt-security` owns registration, login, JWT issuance/refresh, and user records.
- `content-service` owns articles and categories. It publishes category change events.
- `subscription-service` owns subscriptions and a local category mirror, populated from Kafka events.
- `api-gateway` routes the frontend's `/api/**` requests to those services.
- PostgreSQL databases are separately configured for authentication, content, and subscriptions. Kafka carries category changes from content to subscriptions.

Spring Security and JWT filters are configured in the services, not in the gateway. The gateway's current configuration defines routes and CORS; it does not define a custom authentication/security filter.

## Directory map

```text
.
├── .github/
│   ├── workflows/                   # CI/deployment workflow(s)
│   ├── copilot-instructions.md
│   └── instructions/                # Frontend/backend path-specific guidance
├── UI/aviators-ui/
│   ├── app/                         # Next.js App Router pages/layouts
│   ├── features/auth/               # Auth API, forms, Redux slice, types
│   ├── features/content/            # Content API, components, Redux slice, types
│   ├── components/                  # Shared layout/UI components and providers
│   ├── lib/api/                     # Shared Axios client and endpoint helpers
│   └── lib/store/                   # Redux store and typed hooks
├── api-gateway/                     # Spring Cloud Gateway (WebFlux)
├── jwt-security/                    # Authentication service
├── content-service/                 # Article/category service and Kafka producer
├── subscription-service/            # Subscription service and Kafka consumer
└── docker-compose.yml               # Local full stack, PostgreSQL, Kafka
```

Each Java service has its own `pom.xml`, Maven wrapper, `src/main/java`, `src/main/resources`, and `src/test/java`. Backend packages use `config`, `controller`, `dto`, `exception`, `model`, `repository`, `security`, and `service`; content and subscription also have mapping/service implementation packages.

## Build, test, and run

Use Java 21 for the Maven projects. Each backend project is independent; run commands from that service's directory.

### Frontend

```sh
cd UI/aviators-ui
npm ci
npm run dev
npm run lint
npm run build
npm run start
```

`npm run dev` serves on the Next.js default port 3000. Set `NEXT_PUBLIC_API_BASE_URL` to the gateway base URL when it is not `http://localhost:8080`. There is no `test` script in the frontend `package.json`.

### Backend services

For each project below, run the listed Maven commands from its directory:

```sh
cd api-gateway
./mvnw test
./mvnw package
./mvnw spring-boot:run
```

```sh
cd jwt-security
./mvnw test
./mvnw package
./mvnw spring-boot:run
```

```sh
cd content-service
./mvnw test
./mvnw package
./mvnw spring-boot:run
```

```sh
cd subscription-service
./mvnw test
./mvnw package
./mvnw spring-boot:run
```

The configured service ports are gateway `8080`, auth `4000`, content `4001`, and subscription `4002`. Gateway route destinations use Docker service names (`jwt-service`, `content-service`, and `subscription-service`), so the supplied Compose stack is the supported integrated local run. A standalone gateway needs its destinations configured/reachable accordingly.

### Local infrastructure and full stack

Start only the local stateful dependencies:

```sh
docker compose up -d jwt-service-db content-service-db subscription-service-db kafka
```

Start/build the complete stack (including the UI and backend):

```sh
docker compose up --build
```

Stop the stack:

```sh
docker compose down
```

Compose exposes PostgreSQL on host ports `5432`, `5433`, and `5434`; Kafka on `9092` and `29092`; the gateway on `8080`; and the UI on `3000`.

## Cross-cutting rules

### Authentication and API routing

- Browser API calls should use the shared Axios client in `UI/aviators-ui/lib/api/client.ts`, with the gateway as its base URL. Do not call internal service ports from the browser.
- The client attaches the in-memory Redux access token as `Authorization: Bearer <token>` and enables credentials for cookie exchange.
- Auth responses expose an access `token` and user fields; the refresh token is excluded from the JSON response and returned as an HttpOnly `refreshToken` cookie. Refresh uses `POST /api/auth/refresh-token`; do not read, persist, log, or manually forward the refresh token in JavaScript.
- The gateway forwards the `/api/auth/**`, `/api/content/**`, and `/api/subscriptions/**` paths to their respective services. Service JWT filters extract `userId` and `role` from the bearer token. Do not treat the gateway as the authorization boundary.
- `NEXT_PUBLIC_API_BASE_URL` is public frontend configuration, not a place for secrets. Do not commit credentials, signing keys, or production secrets; provide them via a secure runtime environment.

### DTOs, persistence, and errors

- Keep HTTP request/response DTOs separate from JPA entities; use the existing mapper/service boundaries rather than exposing entities directly.
- Preserve request validation (`@Valid`/`@Validated`) and the service-specific error response shapes handled by `@ControllerAdvice`. Do not replace meaningful errors with success-shaped defaults or silently swallow exceptions.
- Keep authorization decisions server-side and consistent with the actual `SecurityConfig` authority names (`ROLE_ADMIN`, `ROLE_AUDIENCE`). Add or update tests when endpoint access rules change.
- The services own separate databases. Do not reach across service database boundaries; subscription category data is mirrored through Kafka.
- There are no checked-in Flyway/Liquibase migrations or SQL migration files. JPA schema behavior is controlled by `spring.jpa.hibernate.ddl-auto`; Compose overrides the default `validate` setting to `update`. Do not assume a migration framework exists.

### Kafka

- The only configured topic is `category-events`, produced by `content-service` and consumed by `subscription-service`.
- Preserve its event shape and semantics: `id`, `title`, `slug`, `eventType`; `eventType` is `UPSERT` or `DELETE`. Use the category ID as the Kafka key.
- The current producer uses Jackson JSON serialization; the consumer uses Jackson JSON deserialization with `CategoryEvent` as its default value type. No dead-letter topic or custom retry/error-handler configuration was found. New consumers/producers must make failure/retry behavior explicit and must not silently discard malformed or failed messages.

## Source-of-truth caveats

- The subscription controller has two GET methods mapped as `/{userId}` and `/{categoryId}` under the same base path. They resolve to the same HTTP method/path pattern; do not assume both APIs are independently addressable until the mapping is clarified.
- The frontend currently requests `/api/content/articles/public` for category filtering, but no matching `/public` controller mapping exists. The controller exposes `/api/content/articles` and `/api/content/articles/{id}`. Verify/fix that contract before adding dependent UI behavior.
- Authentication request DTOs call the submitted password field `passwordHash`; document and preserve the wire name unless the API is deliberately versioned.
