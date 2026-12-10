import { createContext, useContext, useEffect, useState } from 'react';
import { getMeApi, loginApi, logoutApi, signupApi } from '../api/auth.api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMeApi()
      .then((org) => {
        if (active) setOrganization(org);
      })
      .catch(() => {
        if (active) setOrganization(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const data = await loginApi(credentials);
    setOrganization(data.organization);
    return data.organization;
  };

  const signup = async (formData) => {
    const data = await signupApi(formData);
    setOrganization(data.organization);
    return data.organization;
  };

  const logout = async () => {
    await logoutApi();
    setOrganization(null);
  };

  return (
    <AuthContext.Provider value={{ organization, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
