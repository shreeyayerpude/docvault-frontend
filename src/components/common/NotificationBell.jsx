import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function NotificationBell() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  /* ================= FETCH NOTIFICATIONS ================= */
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/notifications", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setNotifications(Array.isArray(data) ? data : []);
      });
  }, [token]);

  /* ================= CLICK NOTIFICATION ================= */
  const handleClick = async (n) => {
    // ✅ STORE DOCUMENT ID FOR NEW BADGE
    const existing =
      JSON.parse(localStorage.getItem("newAssignedDocs")) || [];

    if (!existing.includes(n.document._id)) {
      existing.push(n.document._id);
      localStorage.setItem(
        "newAssignedDocs",
        JSON.stringify(existing)
      );
    }

    // ✅ REDIRECT TO ASSIGNED SECTION
    navigate("/dashboard/categories", {
      state: { scrollToAssigned: true },
    });

    // ✅ DELETE NOTIFICATION
    await fetch(
      `http://localhost:5000/api/notifications/${n._id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setNotifications((prev) =>
      prev.filter((item) => item._id !== n._id)
    );

    setOpen(false);
  };

  return (
    <div className="relative">
      <Bell
        className="cursor-pointer text-gray-600 hover:text-blue-600"
        onClick={() => setOpen(!open)}
      />

      {notifications.length > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">
          {notifications.length}
        </span>
      )}

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white shadow-lg rounded-lg z-50">
          {notifications.length === 0 ? (
            <p className="p-3 text-sm text-gray-500">
              No new notifications
            </p>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => handleClick(n)}
                className="p-3 border-b cursor-pointer hover:bg-gray-100"
              >
                <p className="text-sm font-medium">
                  New document assigned
                </p>
                <p className="text-xs text-gray-500">
                  {n.document?.originalName}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}