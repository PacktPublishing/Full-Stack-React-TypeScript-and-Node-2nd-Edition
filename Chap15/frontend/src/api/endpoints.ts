// Typed wrappers around the API client. Every path is versioned under /api/v1.

import { request, getRefreshToken } from "./client.js";
import type { AuthResponse, Paginated, Post, User } from "./types.js";

export function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function register(email: string, password: string, name: string): Promise<User> {
  return request<User>("/api/v1/auth/register", {
    method: "POST",
    body: { email, password, name },
  });
}

export function refreshToken(): Promise<AuthResponse> {
  const token = getRefreshToken();
  return request<AuthResponse>("/api/v1/auth/refresh", {
    method: "POST",
    body: { refreshToken: token },
  });
}

export function logout(): Promise<void> {
  const token = getRefreshToken();
  return request<void>("/api/v1/auth/logout", {
    method: "POST",
    body: { refreshToken: token },
  });
}

export function getUsers(cursor?: number, take?: number): Promise<Paginated<User>> {
  const params = new URLSearchParams();
  if (cursor !== undefined) {
    params.set("cursor", String(cursor));
  }
  if (take !== undefined) {
    params.set("take", String(take));
  }
  const query = params.toString();
  return request<Paginated<User>>(`/api/v1/users${query ? `?${query}` : ""}`);
}

export function getPosts(cursor?: number, take?: number): Promise<Paginated<Post>> {
  const params = new URLSearchParams();
  if (cursor !== undefined) {
    params.set("cursor", String(cursor));
  }
  if (take !== undefined) {
    params.set("take", String(take));
  }
  const query = params.toString();
  return request<Paginated<Post>>(`/api/v1/posts${query ? `?${query}` : ""}`);
}

export function createPost(title: string, content: string): Promise<Post> {
  return request<Post>("/api/v1/posts", {
    method: "POST",
    body: { title, content, published: true },
  });
}

export function deletePost(id: number): Promise<void> {
  return request<void>(`/api/v1/posts/${id}`, { method: "DELETE" });
}
