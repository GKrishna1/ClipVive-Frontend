import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export default function LoginPage({ register=false }){
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("Secret123!");
  const [err, setErr] = useState(null);

  async function submit(e){
    e.preventDefault();
    try {
      await login({ email, password, device_type: "browser" });
      nav("/dashboard");
    } catch (err) {
      setErr(err.response?.data?.detail ?? err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-brand to-gray-900 p-4">
      <div className="w-full max-w-2xl bg-white/5 rounded-2xl p-8">
        <h1 className="text-white text-2xl font-bold mb-4">Clipvive — Login</h1>
        {err && <div className="text-red-400 mb-3">{err}</div>}
        <form onSubmit={submit} className="space-y-4">
          <input value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-3 rounded bg-white/5" placeholder="email" />
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-3 rounded bg-white/5" placeholder="password" />
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gold text-brand rounded">Sign In</button>
            <Link to="/register" className="underline text-sm text-gray-300">Register</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

