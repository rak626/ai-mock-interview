import { fetchAPI, createRequestInit, createPATCHInit } from '../client';
import type { User, CreateUserInput, UpdateUserInput, PublicUser } from '~/types';

const BASE_URL = '/api/auth';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends CreateUserInput {}

export interface VerifyInput {
  token: string;
}

export const authApi = {
  register: (data: RegisterInput) =>
    fetchAPI<{ message: string }>(`${BASE_URL}/register`, createRequestInit(data)),

  verify: (data: VerifyInput) =>
    fetchAPI<{ message: string }>(`${BASE_URL}/verify`, createRequestInit(data)),

  getProfile: () =>
    fetchAPI<PublicUser>(`${BASE_URL}/profile`, { method: 'GET' }),

  getUsers: () =>
    fetchAPI<PublicUser[]>(`${BASE_URL}/users`, { method: 'GET' }),

  updateUser: (id: string, data: UpdateUserInput) =>
    fetchAPI<PublicUser>(`${BASE_URL}/users`, createPATCHInit({ id, ...data })),

  deleteUser: (id: string) =>
    fetchAPI<void>(`${BASE_URL}/users`, { 
      method: 'DELETE',
      body: JSON.stringify({ id }),
    }),
} as const;

export type AuthApi = typeof authApi;
