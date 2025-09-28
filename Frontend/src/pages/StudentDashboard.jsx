import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function StudentDashboard() {
  const { token } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [mySubs, setMySubs] = useState({});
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

      // fetch my submissions
      const subs = {};
      for (const a of data.assignments) {
        try {
          const sres = await fetch(`http://localhost:5000/api/submissions/assignment/${a._id}/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
         if (sres.ok) {
          const s = await sres.json();
          if (s) subs[a._id] = s; // only set if submission exists
          }
        } catch (e) {}
      }
      setMySubs(subs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [page]);

  // Submit answer + file
  const submit = async (assignmentId) => {
    const fd = new FormData();
    fd.append("assignmentId", assignmentId);
    fd.append("answer", answers[assignmentId] || "");
    if (files[assignmentId]) fd.append("file", files[assignmentId]);

    await fetch("http://localhost:5000/api/submissions", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd
    });
    load();
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-yellow-400 via-orange-500 to-red-600">
      <Navbar />
      <div className="container py-6">
        <h1 className="text-2xl font-semibold mb-4">Student Dashboard</h1>
        <div className="grid gap-4">
          {assignments.map((a) => (
            <div key={a._id} className="p-4 border rounded shadow-sm bg-white">
              <div className="flex justify-between">
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-sm text-gray-600">
                    {a.description} • Subject: {a.subject || "—"}
                  </div>
                </div>
                <div className="text-sm">
                  Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "—"}
                </div>
              </div>

              <div className="mt-3">
                {mySubs[a._id] ? (
                  <div className="p-3 bg-gray-50 rounded">
                    <div className="text-sm">
                      Submitted at: {new Date(mySubs[a._id].submittedAt).toLocaleString()}
                    </div>
                    <div className="mt-1">
                      <span className="font-semibold">Grade:</span>{" "}
                      {mySubs[a._id].grade || "Not graded yet"}
                    </div>
                    <div className="mt-1">
                      <span className="font-semibold">Feedback:</span>{" "}
                      {mySubs[a._id].feedback || "—"}
                    </div>
                    {mySubs[a._id].file && (
                      <a
                        href={`http://localhost:5000/${mySubs[a._id].file}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 text-sm block mt-1"
                      >
                        View Uploaded File
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="mt-2 space-y-2">
                    <textarea
                      placeholder="Your answer"
                      value={answers[a._id] || ""}
                      onChange={(e) => setAnswers({ ...answers, [a._id]: e.target.value })}
                      className="w-full border p-2 rounded"
                    />
                    <input
                      type="file"
                      onChange={(e) => setFiles({ ...files, [a._id]: e.target.files[0] })}
                    />
                    <button
                      onClick={() => submit(a._id)}
                      className="bg-blue-600 text-white px-3 py-1 rounded"
                    >
                      Submit
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex gap-2 mt-6 items-center justify-center">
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
  );
}
