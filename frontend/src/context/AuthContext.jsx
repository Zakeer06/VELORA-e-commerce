import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ADMIN_TOKEN_KEY, TOKEN_KEY, api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSessions = useCallback(async () => {
    const userToken = localStorage.getItem(TOKEN_KEY);
    const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);

    const tasks = [];
    if (userToken) {
      tasks.push(
        api
          .getProfile()
          .then((u) => setUser(u))
          .catch(() => {
            localStorage.removeItem(TOKEN_KEY);
            setUser(null);
          })
      );
    }
    if (adminToken) {
      tasks.push(
        api
          .getAdminProfile()
          .then((a) => setAdmin(a))
          .catch(() => {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
            setAdmin(null);
          })
      );
    }
    await Promise.all(tasks);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const loginUser = async (credentials) => {
    const data = await api.login(credentials);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setUser(data.user);
    return data.user;
  };

  const registerUser = async (payload) => {
    const data = await api.register(payload);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setUser(data.user);
    return data.user;
  };

  const logoutUser = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const refreshUser = async () => {
    const profile = await api.getProfile();
    setUser(profile);
    return profile;
  };

  const loginAdmin = async (credentials) => {
    const data = await api.adminLogin(credentials);
    localStorage.setItem(ADMIN_TOKEN_KEY, data.access_token);
    setAdmin(data.admin);
    return data.admin;
  };

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        isAuthenticated: Boolean(user),
        isAdminAuthenticated: Boolean(admin),
        loginUser,
        registerUser,
        logoutUser,
        refreshUser,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
