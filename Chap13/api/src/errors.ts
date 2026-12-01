// Thrown by the auth service for client-facing failures (mapped to 400).
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}
