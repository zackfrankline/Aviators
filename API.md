# API Gateway reference

Base URL in local Compose: `http://localhost:8080`. The Next.js client uses `NEXT_PUBLIC_API_BASE_URL` and defaults to that origin.

The gateway currently forwards the paths below to the services without a configured path rewrite. It configures CORS for `ALLOWED_ORIGIN` (default `http://localhost:3000`), wildcard headers/methods, and credentials. There is no custom gateway auth filter; the destination service applies its own security rules.

## Authentication

All endpoints are under `/api/auth` and route to `jwt-security`. Registration/login return the access token in JSON and set the refresh token as an HttpOnly cookie. For protected APIs send `Authorization: Bearer <token>`. Refresh requests must include the cookie; the frontend's shared Axios client enables credentials.

| Method and path | Access | Request | Success response |
|---|---|---|---|
| `POST /api/auth/register` | Configured as public | `RegisterRequest` | `AuthResponse` and refresh cookie |
| `POST /api/auth/login` | Configured as public | `AuthRequest` | `AuthResponse` and refresh cookie |
| `POST /api/auth/register-admin` | Configured as public; request requires admin registration secret | `AdminRegisterRequest` | `AuthResponse` and refresh cookie |
| `POST /api/auth/refresh-token` | Configured as public; requires `refreshToken` cookie | Empty JSON body is accepted by the UI; cookie is the credential | `AuthResponse` and rotated refresh cookie |
| `POST /api/auth/logout` | Security configuration has duplicated role-specific matcher declarations; verify effective policy | No body | Text `Successfully Logged Out`; expires refresh cookie |

Request schemas (all fields are JSON strings):

```json
{
  "userName": "reader",
  "password": "..."
}
```

`AuthRequest` is the login body. The backend registration DTO field is named `passwordHash` (the value is passed to the service for password handling); `RegisterRequest` also requires `name`, `userName`, and `email`. `AdminRegisterRequest` adds `secretKey`.

```json
{
  "name": "Reader",
  "userName": "reader",
  "email": "reader@example.test",
  "passwordHash": "..."
}
```

`AuthResponse` JSON has `token`, `id`, `name`, `userName`, `email`, and `role`. Its `refreshToken` property is annotated `@JsonIgnore` and is delivered in a cookie instead. The cookie is named `refreshToken`, has `HttpOnly`, `SameSite=Strict`, path `/`, a seven-day max age, and currently `Secure=false` in controller code.

## Content

All endpoints are under `/api/content` and route to `content-service`.

| Method and path | Access | Request | Success response |
|---|---|---|---|
| `GET /api/content/articles` | Public | None | `ArticleResponseDTO[]` |
| `GET /api/content/articles/{id}` | Public | UUID article ID path segment | `ArticleResponseDTO` |
| `POST /api/content/articles` | `ROLE_ADMIN` | `ArticleRequestDTO` | `ArticleResponseDTO` |
| `PUT /api/content/articles` | `ROLE_ADMIN` | `ArticleRequestDTO` with `id` | `ArticleResponseDTO` |
| `DELETE /api/content/articles` | `ROLE_ADMIN` | `ArticleRequestDTO` with `id` | Text `Article Deleted.` |
| `GET /api/content/categories` | Public | None | `CategoryResponseDTO[]` |
| `POST /api/content/categories` | `ROLE_ADMIN` | `CategoryRequestDTO` | `CategoryResponseDTO` |
| `PUT /api/content/categories` | `ROLE_ADMIN` | `CategoryRequestDTO` with `id` | `CategoryResponseDTO` |
| `DELETE /api/content/categories/{id}` | `ROLE_ADMIN` | UUID category ID path segment | Text `Category Deleted.` |

Article request fields:

```json
{
  "id": "required for update/delete",
  "title": "Article title",
  "slug": "optional",
  "summary": "optional",
  "content": "Article content",
  "status": "Open",
  "categoryId": "category UUID",
  "bannerUrl": "optional",
  "youtubeLink": "optional",
  "pdfUrl": "optional"
}
```

`status` is validated against `Open`, `Working`, `Published`, and `Draft`. Article responses contain `id`, `title`, `slug`, `summary`, `content`, `status`, `categoryId`, `authorId`, `bannerUrl`, `youtubeLink`, `pdfUrl`, `publishedAt`, `createdAt`, and `updatedAt`.

Category request fields are `id` (for update), `name`, `slug`, `createdBy`, and `description`; name and description are required and validated by the DTO. Category responses contain `id`, `name`, `slug`, `description`, and `createdAt`.

**Known mismatch:** the frontend currently calls `GET /api/content/articles/public` (optionally with `categoryId`) for filtering, but there is no corresponding controller mapping in the current content service. The controller paths above are the routes actually defined in source.

## Subscriptions

All controller mappings are under `/api/subscriptions` and route to `subscription-service`.

| Method and path | Configured access | Request | Success response |
|---|---|---|---|
| `GET /api/subscriptions/categories` | `ROLE_ADMIN` | None | `CategoryMirrorDto[]` (`id`, `name`, `slug`, `createdAt`) |
| `GET /api/subscriptions/{userId}` | Intended `ROLE_AUDIENCE` | User ID path segment | `CategoryIdResponseDTO[]` (`categoryId`) |
| `GET /api/subscriptions/{categoryId}` | Controller declares this for category subscriber count | Category ID path segment | `SubscriptionCountResponseDTO` (`userCount`, `categoryId`) |
| `POST /api/subscriptions/{categoryId}` | `ROLE_AUDIENCE` | Category ID path segment | Text response from service |
| `DELETE /api/subscriptions/{categoryId}` | `ROLE_AUDIENCE` | Category ID path segment | Text response from service |

**Ambiguous route:** both GET handlers above use the identical HTTP mapping pattern `GET /api/subscriptions/{...}`. The parameter names do not distinguish routes, so the two GET contracts cannot be reliably addressed separately as currently written. The security configuration also has path rules for the user read and admin count that should be reconciled with the actual mapping before clients rely on either behavior.

## Error behavior

Error body shapes are not uniform across services. The auth service commonly returns `error`, `message`, `timestamp`, and (for validation) `fieldErrors`. Content errors are generally a JSON object with an `error` key. Subscription errors use an `Error` key. Preserve and inspect the response status/body rather than assuming a single cross-service error schema.
