import { apiRequest } from "./queryClient";
import type { LoginCredentials, User } from "@shared/schema";

export interface AuthResponse {
  token: string;
  user: Omit<User, 'password'>;
}

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await apiRequest('POST', '/api/auth/login', credentials);
  const data = await response.json();
  
  // Store token in localStorage
  localStorage.setItem('authToken', data.token);
  
  return data;
}

export async function logout(): Promise<void> {
  const token = localStorage.getItem('authToken');
  if (token) {
    try {
      await apiRequest('POST', '/api/auth/logout');
    } catch (error) {
      // Ignore logout errors
    }
  }
  localStorage.removeItem('authToken');
}

export async function getCurrentUser(): Promise<Omit<User, 'password'> | null> {
  const token = localStorage.getItem('authToken');
  if (!token) {
    return null;
  }

  try {
    const response = await fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      localStorage.removeItem('authToken');
      return null;
    }
    
    return await response.json();
  } catch (error) {
    localStorage.removeItem('authToken');
    return null;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem('authToken');
}

export function isAuthenticated(): boolean {
  return !!getAuthToken();
}
