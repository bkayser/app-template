export const E2E_PORT = 3100;
export const E2E_AUTH_SECRET = "e2e-only-secret-not-used-anywhere-else";
/** The local test database from docker-compose. Never point this at a hosted database. */
export const E2E_DB = "postgres://app:app@localhost:5440/app_test";

export const ADMIN = "admin@example.com";
export const MEMBER = "member@example.com";
