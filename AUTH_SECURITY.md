# Auth Security Architecture

This project uses a layered authentication model designed for production review standards.

## Core Design

- Passwords are never stored in plaintext.
  - Stored as bcrypt hashes in MongoDB (`passwordHash`).
- Access tokens are short-lived JWTs.
  - Include `sub` (user id) and `tv` (tokenVersion claim).
- Refresh tokens are random opaque values.
  - Stored as SHA-256 hash in DB (`refreshTokenHash`).
  - Sent to client as HttpOnly cookie only.

## Token Invalidation Strategy

- User document includes `tokenVersion`.
- Access token carries `tv` claim.
- Protected endpoint checks `payload.tv === user.tokenVersion`.
- On logout, server increments `tokenVersion` and clears refresh token.
  - Result: previously issued access tokens become invalid immediately.

## Endpoints

- `POST /api/auth/signup`
  - Creates user, stores bcrypt hash, issues access token and refresh cookie.
- `POST /api/auth/login`
  - Verifies bcrypt hash, issues access token and refresh cookie.
- `GET /api/auth/me`
  - Validates JWT signature + tokenVersion match.
- `POST /api/auth/refresh`
  - Validates refresh cookie hash and expiry, rotates refresh token, issues new access token.
- `POST /api/auth/logout`
  - Clears refresh token, increments tokenVersion, expires cookie.

## Frontend Security Behavior

- Access token is attached to API requests by interceptor.
- Auth API requests include credentials for cookie transport.
- On `401`, interceptor attempts one refresh and retries once.
- Session restoration uses refresh flow when local access token is missing or expired.

## Environment Settings

Use `.env` values based on deployment:

- `TOKEN_EXPIRES_IN=15m`
- `REFRESH_TOKEN_EXPIRES_IN_DAYS=7`
- `COOKIE_SECURE=false` for local HTTP, `true` for HTTPS
- `CORS_ORIGIN` set to the frontend origin
- Strong `JWT_SECRET`

## Verification

Run backend security tests:

```bash
npm run test:server
```

Tests cover:

- Password hashing on signup
- Login and user detail retrieval
- Refresh token rotation
- Refresh invalidation on logout
- Access token invalidation via tokenVersion
