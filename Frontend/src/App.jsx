import React, { useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { Link, useNavigate, Navigate } from "react-router-dom";

export default function App() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "teacher") navigate("/teacher");
      else if (user.role === "student") navigate("/student");
    }
  }, [user, navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
        <div className="p-8 shadow rounded bg-white">
          <h1 className="text-xl font-bold mb-4">Assignment Portal</h1>
          <div className="space-x-2">
            <Link to="/login" className="px-4 py-2 bg-blue-600 text-white rounded">
              Login
            </Link>
            <Link to="/register" className="px-4 py-2 border rounded">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // While redirecting, show nothing
  return null;
}
