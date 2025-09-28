import React, { useState } from "react";
import { apiFetch } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const { loginLocal } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      const data = await apiFetch("/auth/login", { method: "POST", body: { email, password }});
      loginLocal(data.token, data.user);
      if (data.user.role === "admin") navigate("/admin");
      else if (data.user.role === "teacher") navigate("/teacher");
      else navigate("/student");
    } catch (error) {
      setErr(error.message || "Login failed");
    }
  };

  return (
   <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">

      <div className="bg-white p-8 shadow rounded w-full max-w-md">
        <h2 className="text-2xl mb-4">Login</h2>
        {err && <div className="bg-red-100 text-red-700 p-2 rounded mb-3">{err}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full border p-2 rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" className="w-full border p-2 rounded" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
        </form>
        <div className="mt-3 text-sm">No account? <Link to="/register" className="text-blue-600">Register</Link></div>
      </div>
    </div>
  );
}
