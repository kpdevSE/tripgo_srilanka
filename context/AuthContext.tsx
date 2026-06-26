"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface SavedFavorites {
  destinations: string[];
  accommodations: string[];
  activities: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  profilePicture?: string;
  preferences: string[];
  savedFavorites: SavedFavorites;
  emailAlerts: boolean;
  phone?: string;
  countryCode?: string;
  birthday?: string;
  address?: string;
  nationality?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (fields: Partial<User> & { email?: string; password?: string }) => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("tipgo_jwt_token");
    if (storedToken) {
      setToken(storedToken);
      fetchProfile(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (authToken: string) => {
    try {
      const res = await fetch("/api/auth/profile", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        logout();
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return false;
      }
      localStorage.setItem("tipgo_jwt_token", data.token);
      setToken(data.token);
      setUser(data.user);
      return true;
    } catch (err: any) {
      setError(err.message || "Login failed.");
      return false;
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return false;
      }
      localStorage.setItem("tipgo_jwt_token", data.token);
      setToken(data.token);
      setUser(data.user);
      return true;
    } catch (err: any) {
      setError(err.message || "Registration failed.");
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("tipgo_jwt_token");
    setToken(null);
    setUser(null);
    setError(null);
  };

  const updateProfile = async (fields: Partial<User> & { email?: string; password?: string }): Promise<boolean> => {
    if (!token) return false;
    setError(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update profile.");
        return false;
      }
      
      // Sync JWT token if it was re-signed
      if (data.token) {
        localStorage.setItem("tipgo_jwt_token", data.token);
        setToken(data.token);
      }
      
      setUser(data.user);
      return true;
    } catch (err: any) {
      setError(err.message || "Failed to update profile.");
      return false;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
