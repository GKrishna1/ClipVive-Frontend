import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import { useAuth } from "./auth/AuthProvider";

export default function App(){
  const { token } = useAuth();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage/>}/>
        <Route path="/register" element={<LoginPage register/>}/>
        <Route path="/dashboard" element={ token ? <Dashboard/> : <Navigate to="/login" replace/> } />
        <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} replace/>} />
      </Routes>
    </BrowserRouter>
  );
}

