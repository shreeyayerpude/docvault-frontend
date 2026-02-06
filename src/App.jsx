import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

/* AUTH */
import Login from "./pages/auth/Login";

/* LAYOUT */
import DashboardLayout from "./components/layout/DashboardLayout";

/* DASHBOARD PAGES */
import DashboardHome from "./pages/dashboard/DashboardHome";
import Categories from "./pages/dashboard/Categories";
import CategoryDocuments from "./pages/dashboard/CategoryDocuments";
import Upload from "./pages/dashboard/Upload";
import Profile from "./pages/dashboard/Profile";
import Master from "./pages/dashboard/Master";
import AssignPage from "./pages/dashboard/AssignPage";
import AdminUsers from "./pages/dashboard/AdminUsers";
import AdminUserDocuments from "./pages/dashboard/AdminUserDocuments";
import AssignedDocuments from "./pages/dashboard/AssignedDocuments"; // ✅ NEW
import SearchResults from "./pages/dashboard/SearchResults";

function App() {
  const { token } = useAuth();

  return (
    <Routes>
      {/* ================= AUTH ================= */}
      <Route
        path="/"
        element={token ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      {/* ================= DASHBOARD ================= */}
      <Route
        path="/dashboard"
        element={token ? <DashboardLayout /> : <Navigate to="/" replace />}
      >
        {/* HOME */}
        <Route index element={<DashboardHome />} />

        {/* CATEGORIES */}
        <Route path="categories" element={<Categories />} />
        <Route
          path="categories/:categoryId"
          element={<CategoryDocuments />}
        />

        {/* ✅ ASSIGNED DOCUMENTS (FOR NOTIFICATIONS) */}
        <Route
          path="assigned"
          element={<AssignedDocuments />}
        />

        {/* UPLOAD */}
        <Route path="upload" element={<Upload />} />

        {/* ASSIGN USERS TO DOCUMENT */}
        <Route path="assign/:documentId" element={<AssignPage />} />

        {/* PROFILE */}
        <Route path="profile" element={<Profile />} />

        {/* MASTER */}
        <Route path="master" element={<Master />} />

        {/* ADMIN → USERS */}
        <Route path="users" element={<AdminUsers />} />

        {/* ADMIN → USER DOCUMENTS */}
        <Route
          path="users/:userId"
          element={<AdminUserDocuments />}
        />
      </Route>

      {/* ================= FALLBACK ================= */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>

    
  );
  
}

export default App;