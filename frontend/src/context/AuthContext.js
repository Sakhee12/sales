import React, { createContext, useState, useEffect, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api, { getErrorMessage } from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { id, name, email, role, adminKey?, adminId? }
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // initial bootstrap from storage

  useEffect(() => {
    bootstrap();
  }, []);

  const bootstrap = async () => {
    try {
      const storedToken = await AsyncStorage.getItem("token");
      const storedUser = await AsyncStorage.getItem("user");
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      // ignore, treat as logged out
    } finally {
      setIsLoading(false);
    }
  };

  const persistSession = async (newToken, newUser) => {
    await AsyncStorage.setItem("token", newToken);
    await AsyncStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const requestAccess = async ({ name, email, password }) => {
    const res = await api.post("/auth/request-access", { name, email, password });
    return res.data; // don't persist session as they can't login yet
  };

  const login = async ({ email, password }) => {
    const res = await api.post("/auth/login", { email, password });
    await persistSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(["token", "user"]);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        role: user?.role || null,
        requestAccess,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};

export { getErrorMessage };
