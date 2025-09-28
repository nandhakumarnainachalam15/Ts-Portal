import React, { useState } from "react";
import { apiFetch } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [subject, setSubject] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const { loginLocal } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!name || !email || !password) { setErr("All fields required"); return; }
    try {
      const data = await apiFetch("/auth/register", { method: "POST", body: { name, email, password, role, subject }});
      loginLocal(data.token, data.user);
      if (data.user.role === "admin") navigate("/admin");
      else if (data.user.role === "teacher") navigate("/teacher");
      else navigate("/student");
    } catch (error) {
      setErr(error.message || "Registration failed");
    }
  };

  return (
   <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-400 via-blue-500 to-purple-600">
      <div className="bg-white p-8 shadow rounded w-full max-w-md">
        <h2 className="text-2xl mb-4">Register</h2>
        {err && <div className="bg-red-100 text-red-700 p-2 rounded mb-3">{err}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full border p-2 rounded" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} />
          <input className="w-full border p-2 rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <select value={role} onChange={e=>setRole(e.target.value)} className="w-full border p-2 rounded">
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
          {role === "teacher" && (
            <input className="w-full border p-2 rounded" placeholder="Subject (e.g., Math)" value={subject} onChange={e=>setSubject(e.target.value)} />
          )}
          <input type="password" className="w-full border p-2 rounded" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="w-full bg-green-600 text-white py-2 rounded">Register</button>
        </form>
      </div>
    </div>
  );
}
