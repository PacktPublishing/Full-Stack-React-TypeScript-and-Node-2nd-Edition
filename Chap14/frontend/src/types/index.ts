export type Role = 'USER' | 'ADMIN' | 'MODERATOR';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  published: boolean;
  views: number;
  authorId: number;
  author?: Pick<User, 'id' | 'username'>;
  createdAt: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
}

export interface PostList {
  data: Post[];
  meta: { total: number; page: number; totalPages: number };
}
