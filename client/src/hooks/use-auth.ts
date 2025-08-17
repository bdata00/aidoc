import { useState, useEffect } from 'react';
import { getCurrentUser, login, logout, isAuthenticated } from '@/lib/auth';
import type { LoginCredentials, User } from '@shared/schema';

export function useAuth() {
  const [user, setUser] = useState<Omit<User, 'password'> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (isAuthenticated()) {
        try {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        } catch (error) {
          setUser(null);
        }
      }
      setLoading(false);
    }

    checkAuth();
  }, []);

  const signIn = async (credentials: LoginCredentials) => {
    const authResponse = await login(credentials);
    setUser(authResponse.user);
    return authResponse;
  };

  const signOut = async () => {
    await logout();
    setUser(null);
  };

  return {
    user,
    loading,
    signIn,
    signOut,
    isAuthenticated: !!user,
  };
}
