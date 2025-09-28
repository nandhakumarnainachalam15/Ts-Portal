import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiFetch } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", subject: "" });
  const [message, setMessage] = useState(null);
  const [stats, setStats] = useState(null);

  // Load teachers
  const loadTeachers = async () => {
    try {
      const data = await apiFetch("/admin/teachers", { token });
      setTeachers(data);
    } catch (e) {
      console.error(e);
    }
  };

  // Load stats
  const loadStats = async () => {
    try {
      const data = await apiFetch("/admin/stats", { token });
      setStats(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadTeachers();
    loadStats();
  }, []);

  // Create new teacher
  const createTeacher = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await apiFetch("/admin/teacher", { method: "POST", token, body: form });
      setMessage(res.message);
      setForm({ name: "", email: "", password: "", subject: "" });
      loadTeachers();
      loadStats();
    } catch (err) {
      setMessage(err.message || "Failed");
    }
  };

  // Assign subject
  const assign = async (teacherId) => {
    const subject = prompt("Enter subject to assign (e.g., Physics):");
    if (!subject) return;
    try {
      const res = await apiFetch("/admin/assign-subject", {
        method: "POST",
        token,
        body: { teacherId, subject }
      });
      alert("Assigned subject successfully");
      loadTeachers();
    } catch (err) {
      alert(err.message || "Failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-500 via-teal-400 to-green-500">
      <Navbar />
      <div className="container py-6">
        <h1 className="text-2xl font-semibold mb-4">Admin Dashboard</h1>

        {/* Stats cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="p-4 bg-blue-100 rounded shadow">Users: {stats.usersCount}</div>
            <div className="p-4 bg-green-100 rounded shadow">Teachers: {stats.teachersCount}</div>
            <div className="p-4 bg-yellow-100 rounded shadow">Students: {stats.studentsCount}</div>
            <div className="p-4 bg-purple-100 rounded shadow">Assignments: {stats.assignmentsCount}</div>
            <div className="p-4 bg-red-100 rounded shadow">Submissions: {stats.submissionsCount}</div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create teacher form */}
          <div className="p-4 border rounded shadow-sm">
            <h2 className="font-semibold mb-2">Create Teacher</h2>
            {message && <div className="mb-2 text-sm text-green-700">{message}</div>}
            <form onSubmit={createTeacher} className="space-y-2">
              <input
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
            </form>
          </div>

          {/* Teachers list */}
          <div className="p-4 border rounded shadow-sm">
            <h2 className="font-semibold mb-2">Teachers</h2>
            <ul>
              {teachers.map((t) => (
                <li
                  key={t._id}
                  className="flex justify-between items-center py-2 border-b"
                >
                  <div>
                    <div className="font-medium">{t.name}</div>
                    <div className="text-sm text-gray-600">
                      {t.email} • {t.subject || "No subject"}
                    </div>
                  </div>
                  <div>
                    <button
                      onClick={() => assign(t._id)}
                      className="px-3 py-1 bg-yellow-400 rounded"
                    >
                      Assign
                    </button>
                  </div>
                </li>
              ))}
              {teachers.length === 0 && (
                <li className="text-sm text-gray-500">No teachers found</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
