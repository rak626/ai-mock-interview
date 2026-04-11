export type UserRole = 'candidate' | 'admin' | 'super_admin';

export interface User {
  id: string;
  name: string | null;
  email: string;
  email_verified: Date | null;
  image: string | null;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  role?: UserRole;
  image?: string | null;
}

export interface PublicUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: UserRole;
}

export interface Session {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: UserRole;
  };
  expires: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}
