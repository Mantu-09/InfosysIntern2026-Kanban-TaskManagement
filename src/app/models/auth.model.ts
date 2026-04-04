export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  confirmPassword: string;
  name?: string;
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: string;
}

export interface AuthApiResponse {
  token: string;
  user: User;
  expiresAt: string;
}
