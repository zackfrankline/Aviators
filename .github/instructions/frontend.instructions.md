---
applyTo: "**/UI/aviators-ui/**/*.{ts,tsx}"
---

# Frontend instructions

## Routing and components

- This is a Next.js App Router project. Add routes as `app/**/page.tsx`; use `layout.tsx` for shared route layout. Existing `(auth)` and `(main-app)` folders are route groups and do not appear in URLs.
- Follow feature-first organization under `features/auth`, `features/content`, and `features/profile`. Put reusable layout/UI elements in `components/`.
- Keep component props and API/state values explicitly typed. The project enables TypeScript `strict`; do not introduce `any` to bypass diagnostics.
- Follow the existing server/client component boundary. Use client components only where browser interaction, Redux, forms, or editor state require them.

## Data fetching and state

- Use the shared Axios instance exported by `lib/api/client.ts`; feature API modules belong under `features/<feature>/api/`.
- Existing async state uses Redux Toolkit slices and `createAsyncThunk`. Keep endpoint calls in feature API modules and state transitions in slices rather than duplicating raw network calls in page components.
- Preserve the shared client's `withCredentials` setting, request/response interceptors, 401 refresh queue, and in-memory Redux token source.
- Do not assume a server-side Next.js data layer, React Query, or a frontend test script; none is configured in `package.json`.

## Gateway and authentication

- `NEXT_PUBLIC_API_BASE_URL` selects the API base; the fallback is `http://localhost:8080`. Requests go through the Spring Cloud Gateway paths `/api/auth/**`, `/api/content/**`, and `/api/subscriptions/**`.
- The request interceptor sends `Authorization: Bearer <accessToken>` from Redux state when available. The access token is kept in application state; do not put access or refresh tokens in local storage, URLs, logs, or source.
- `withCredentials: true` sends/receives the auth service's HttpOnly refresh cookie. Silent refresh calls `POST /api/auth/refresh-token`; refresh tokens are not readable by JavaScript.
- Public content reads may work without a bearer token. Protected writes/subscription APIs require the service-authorized JWT role. Do not attempt to enforce authorization only in the UI.
- Do not call service container/host ports directly from browser code.

## API contract and validation

- Derive request/response types from the backend DTOs and keep them in the relevant feature `types/` modules. Do not serialize JPA entities or infer undocumented fields.
- Current backend route source has no `/api/content/articles/public` mapping, although `features/content/api/contentApi.ts` calls it. Confirm the route contract before adding or relying on that call.
- Auth request wire names currently include `passwordHash` for registration; preserve the backend DTO field name unless the API contract is intentionally changed.
- Handle loading, empty, and error states explicitly. Preserve server error details where available; do not turn failed requests into successful empty results.

## Commands

Run from `UI/aviators-ui`:

```sh
npm ci
npm run dev
npm run lint
npm run build
```

There is no `npm test` script in the current package manifest.
