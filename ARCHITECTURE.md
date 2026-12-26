# Aviators architecture

This document records the runtime structure discoverable in the repository. It distinguishes configured behavior from apparent intent; known route mismatches are called out rather than treated as supported contracts.

## Services and data ownership

| Component | Responsibility | Data ownership |
|---|---|---|
| `UI/aviators-ui` | Next.js App Router UI for authentication, articles, categories, and user-facing pages. Calls the gateway through the shared Axios client. | No direct database access. |
| `api-gateway` | Spring Cloud Gateway (WebFlux) entry point on port `8080`; routes `/api/content/**`, `/api/auth/**`, and `/api/subscriptions/**`; applies configured global CORS. | No database configured. No custom gateway authentication filter is configured. |
| `jwt-security` | Registration/login, password authentication, JWT/access-token and refresh-token handling, and auth endpoints. | PostgreSQL database `auth_db`; JPA entity `User` maps to `users`. No custom schema is configured. |
| `content-service` | Article/category CRUD and public reads; publishes category lifecycle events. | PostgreSQL database `content_db`; entities map to `articles` and `categories`. `Article.content` is stored as PostgreSQL `jsonb`. No custom schema is configured. |
| `subscription-service` | User/category subscriptions and a local category mirror maintained from Kafka events. | PostgreSQL database `subscription_db`; entities map to `subscriptions` and `categories_mirror`. Subscription identity is composite (`userId`, `categoryId`). No custom schema is configured. |
| Kafka | Carries category change notifications from content to subscriptions. | One-node KRaft broker in Compose; topic `category-events`. |

Each PostgreSQL database is provisioned by its own Compose service. The resource files default to `spring.jpa.hibernate.ddl-auto=validate`; the Compose service definitions override this with `update`. No Flyway/Liquibase configuration or checked-in SQL migration files were found.

## Gateway routes and security

The gateway listens on port `8080` and forwards paths without a configured path rewrite:

| Route id | Path predicate | Destination |
|---|---|---|
| `content-service` | `/api/content/**` | `http://content-service:4001` |
| `auth-service` | `/api/auth/**` | `http://jwt-service:4000` |
| `subscription-service` | `/api/subscriptions/**` | `http://subscription-service:4002` |

Global CORS allows the configured `ALLOWED_ORIGIN` (default `http://localhost:3000`), wildcard headers/methods, and credentials. These are gateway routing/CORS settings, not authentication filters.

Authorization is enforced by service-level Spring Security chains:

- `jwt-security` is stateless and registers a JWT filter. `/api/auth/**` is configured as permitted; logout also has duplicated role-specific matcher declarations that should be reviewed before relying on its effective access policy.
- `content-service` is stateless. `GET /api/content/articles`, `GET /api/content/articles/{id}`, and `GET /api/content/categories` are public. Article writes and category POST/PUT/DELETE require `ROLE_ADMIN`; other requests require authentication.
- `subscription-service` is stateless and registers a JWT filter. Its configuration declares admin access for category listing and audience access for subscription reads/writes. The controller's two GET `/{...}` declarations collide at the same route pattern; do not infer a reliable user-count-versus-user-subscriptions endpoint from the names alone.
- The service JWT filters read `Authorization: Bearer ...`, extracting `userId` and `role` claims to populate the security context. The gateway has no custom filter that validates or replaces those claims.

## Kafka event flow

There is one topic and one configured producer/consumer pair:

| Topic | Producer | Consumer | Key | JSON payload |
|---|---|---|---|---|
| `category-events` | `content-service` `KafkaPublisherService`, called for category create/update/delete | `subscription-service` `KafkaConsumerService` in group `subscription-service-group` | Category ID | `{"id":"<category UUID>","title":"<category name>","slug":"<category slug>","eventType":"UPSERT|DELETE"}` |

`UPSERT` causes the consumer to save a `CategoryMirror`; `DELETE` removes it by ID. Content configures Jackson JSON serialization and uses the ID as the key. Subscription configures Jackson JSON deserialization, trusts packages (`*`), and sets `CategoryEvent` as the default payload type. There is no configured dead-letter topic or explicit custom retry/error handler.

```mermaid
flowchart LR
    Browser[Next.js UI] -->|HTTP /api/*; Bearer access token, cookie credentials| Gateway[Spring Cloud Gateway :8080]
    Gateway -->|/api/auth/**| Auth[jwt-security :4000]
    Gateway -->|/api/content/**| Content[content-service :4001]
    Gateway -->|/api/subscriptions/**| Subs[subscription-service :4002]
    Auth --> AuthDB[(PostgreSQL auth_db)]
    Content --> ContentDB[(PostgreSQL content_db)]
    Subs --> SubsDB[(PostgreSQL subscription_db)]
    Content -->|category-events: UPSERT / DELETE| Kafka[(Kafka)]
    Kafka -->|CategoryEvent| Subs
```

## Directory map

```text
.github/
  workflows/                         # Deploy workflow
  instructions/                      # Path-specific Copilot guidance
UI/aviators-ui/
  app/                               # Route groups, pages, layouts, global CSS
  features/auth/                     # Auth API/forms/state/types
  features/content/                  # Content API/components/state/types/editor
  features/profile/                  # Profile feature
  components/                        # Shared layout, UI, and store provider
  lib/api/                           # Axios client and endpoint helpers
  lib/store/                         # Redux setup and typed hooks
api-gateway/
  src/main/resources/application.yml # Gateway routes and CORS
jwt-security/
  src/main/java/.../                 # config, controller, dto, model,
                                     # repository, security, service, exception
  src/main/resources/application.properties
content-service/
  src/main/java/.../                 # config, controller, dto, mapper, model,
                                     # repository, security, service, utility
  src/main/resources/application.properties
subscription-service/
  src/main/java/.../                 # config, controller, dto, mapper, model,
                                     # repository, security, service
  src/main/resources/application.properties
docker-compose.yml                   # Services, databases, Kafka, frontend
```

## Configuration and local run

Java projects target Java 21 and use Maven wrappers. Framework versions differ by module: `jwt-security` uses Spring Boot `3.5.9`; `content-service` uses `4.0.3`; `api-gateway` and `subscription-service` use `4.0.6`; the gateway imports Spring Cloud `2025.1.1`. The frontend uses Next.js `16.2.6`, React `19.2.4`, and TypeScript `5` (strict mode).

Run the complete local stack from the workspace root:

```sh
docker compose up --build
```

Or start just databases and Kafka:

```sh
docker compose up -d jwt-service-db content-service-db subscription-service-db kafka
```

For the frontend, from `UI/aviators-ui`:

```sh
npm ci
npm run dev
npm run lint
npm run build
```

For each backend project (`api-gateway`, `jwt-security`, `content-service`, `subscription-service`), from that project's directory:

```sh
./mvnw test
./mvnw package
./mvnw spring-boot:run
```

The gateway destinations use Docker DNS names in `application.yml`; use Compose for the integrated local environment unless the destinations are otherwise made resolvable.
