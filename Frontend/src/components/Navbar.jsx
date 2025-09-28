import React from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-gray-800 text-white p-3">
      <div className="container flex justify-between items-center">
        <div className="text-lg font-semibold">Assignment Portal</div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div>{user.name} ({user.role})</div>
              <button onClick={logout} className="bg-red-600 px-3 py-1 rounded">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
