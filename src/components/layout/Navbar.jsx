import { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import NotificationBell from "../common/NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* CLOSE DROPDOWN ON OUTSIDE CLICK */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="h-16 bg-white border-b flex items-center justify-between px-6">
      {/* LEFT */}
      <h1 className="text-lg font-semibold text-gray-800">
        Welcome
      </h1>

      {/* RIGHT */}
      
      <div className="flex items-center gap-6">
        {/* 🔔 NOTIFICATION BELL (NEW SYSTEM) */}
        {user?.role==="USER" && <NotificationBell />}

        {/* USER MENU */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg
                       hover:bg-gray-100 transition"
          >
            <div
              className="w-8 h-8 rounded-full bg-blue-600 text-white
                         flex items-center justify-center font-semibold"
            >
              {user?.email?.charAt(0).toUpperCase()}
            </div>

            <span className="text-sm text-gray-700">
              {user?.email}
            </span>
          </button>

          {open && (
            <div
              className="absolute right-0 mt-2 w-48 bg-white
                         border rounded-lg shadow-lg z-50"
            >
              <button
                onClick={() => {
                  setOpen(false);
                  navigate("/dashboard/profile");
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                👤 Profile
              </button>

              <div className="h-px bg-gray-200 my-1" />

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2
                           text-red-600 hover:bg-red-50"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}