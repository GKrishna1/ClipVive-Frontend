import React, { createContext, useContext, useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import api from "../lib/api";

const AuthContext = createContext();

const DEVICE_ID_KEY = "clipvive_device_id";
const TOKEN_KEY = "clipvive_token";

export function AuthProvider({ children }){
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);

  // ensure device_id exists
  useEffect(() => {
    if (!localStorage.getItem(DEVICE_ID_KEY)) {
      localStorage.setItem(DEVICE_ID_KEY, uuidv4());
    }
  }, []);

  useEffect(() => {
    if (token){
      api.setToken(token);
      // optionally fetch /api/me
      api.get("/api/me").then(r => setUser(r.data)).catch(()=> setUser(null));
    } else {
      api.setToken(null);
      setUser(null);
    }
  }, [token]);

  const login = async ({email, password, device_type="browser"}) => {
    const device_id = localStorage.getItem(DEVICE_ID_KEY);
    const res = await api.post("/auth/login", { email, password, device_id, device_type });
    const access_token = res.data.access_token;
    localStorage.setItem(TOKEN_KEY, access_token);
    setToken(access_token);
    return res.data;
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch(_) {}
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ token, setToken, user, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext);

