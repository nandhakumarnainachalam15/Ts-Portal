import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function TeacherDashboard() {
  const { token, user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "", files: null });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Load assignments
  const load = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/assignments?page=${page}&limit=5`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAssignments(data.assignments || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [page]);

  // Create new assignment with file upload
  const create = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("dueDate", form.dueDate);
    fd.append("subject", user.subject);
    if (form.files) {
      for (let f of form.files) {
        fd.append("resources", f);
      }
    }
    await fetch("http://localhost:5000/api/assignments", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd
    });
    setForm({ title: "", description: "", dueDate: "", files: null });
    load();
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-600 via-pink-500 to-red-500">
      <Navbar />
      <div className="container py-6">
        <h1 className="text-2xl font-semibold mb-4">Teacher Dashboard</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Create Assignment Form */}
          <div className="p-4 border rounded shadow-sm bg-white">
            <h3 className="font-semibold">Create Assignment</h3>
            <form onSubmit={create} className="space-y-2 mt-2">
              <input
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                type="file"
                multiple
                onChange={(e) => setForm({ ...form, files: e.target.files })}
                className="w-full"
              />
              <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
            </form>
          </div>

          {/* Assignment List */}
          <div className="p-4 border rounded shadow-sm bg-white">
            <h3 className="font-semibold">Your Assignments</h3>
            <ul className="mt-3">
              {assignments.map((a) => (
                <li key={a._id} className="border-b py-2">
                  <div className="font-medium">{a.title}</div>
                  <div className="text-sm text-gray-600">
                    {a.description} • Subject: {a.subject || "—"}
                  </div>
                  {a.resources && a.resources.length > 0 && (
                    <div className="mt-1">
                      {a.resources.map((r, idx) => (
                        <a
                          key={idx}
                          href={`http://localhost:5000/${r}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 text-sm block"
                        >
                          Resource {idx + 1}
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {/* Pagination */}
            <div className="flex gap-2 mt-4 items-center">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Prev
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
