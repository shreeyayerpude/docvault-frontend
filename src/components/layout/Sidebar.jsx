import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Folder,
  Upload,
  Shield,
  Users, // 👈 NEW ICON
} from "lucide-react";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2 rounded-lg transition ${
    isActive
      ? "bg-gray-800 text-white"
      : "hover:bg-gray-800 hover:text-white"
  }`;

export default function Sidebar() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  return (
    <aside className="w-64 bg-gray-900 text-gray-300 min-h-screen p-6">
      <h1 className="text-white text-xl font-semibold mb-10">
        DocVault
      </h1>

      <nav className="space-y-2">
        <NavLink to="/dashboard" className={linkClass}>
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink to="/dashboard/categories" className={linkClass}>
          <Folder size={18} />
          Categories
        </NavLink>

        <NavLink to="/dashboard/upload" className={linkClass}>
          <Upload size={18} />
          Upload
        </NavLink>

        {/* ================= ADMIN ONLY ================= */}
        {isAdmin && (
          <>
            <NavLink to="/dashboard/master" className={linkClass}>
              <Shield size={18} />
              Master
            </NavLink>

            {/* 🧑‍💼 USER DETAILS */}
            <NavLink to="/dashboard/users" className={linkClass}>
              <Users size={18} />
              User Details
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}