// Shared API response shapes. These mirror the backend contract under /api/v1.

export type Role = "USER" | "ADMIN";

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

// login and refresh both return the user alongside fresh tokens, so the
// frontend can repopulate the role after a page reload.
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  published: boolean;
  authorId: number;
  createdAt: string;
  updatedAt: string;
}

// The posts list endpoint returns a page of data plus an opaque cursor.
export interface Paginated<T> {
  data: T[];
  nextCursor: number | null;
}
