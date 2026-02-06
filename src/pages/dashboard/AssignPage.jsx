import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AssignPage() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [users, setUsers] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  /* ================= FETCH USERS ================= */
  useEffect(() => {
    fetch("http://localhost:5000/api/users", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setUsers(Array.isArray(data) ? data : []);
      })
      .catch(() => setError("Failed to load users"));
  }, [token]);

  /* ================= TOGGLE PERMISSION ================= */
  const togglePermission = (userId, perm) => {
    setPermissions((prev) => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [perm]: !prev[userId]?.[perm],
      },
    }));
  };

  /* ================= SAVE ASSIGNMENT ================= */
  const saveAssignment = async () => {
    setError("");
    setSuccess("");

    const payload = Object.entries(permissions)
      .filter(([_, perms]) => perms.view || perms.download || perms.update)
      .map(([userId, perms]) => ({
        user: userId,
        permissions: {
          view: !!perms.view,
          download: !!perms.download,
          update: !!perms.update,
        },
      }));

    console.log("ASSIGN PAYLOAD 👉", payload);

    if (payload.length === 0) {
      setError("Select at least one permission");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(
        `http://localhost:5000/api/documents/${documentId}/assign`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ assignments: payload }),
        }
      );

      if (!res.ok) {
        throw new Error("Assignment failed");
      }

      setSuccess("✅ Document assigned successfully");

      // ⏳ Let user SEE success before leaving
      setTimeout(() => {
        navigate(-1); // go back to previous page
      }, 1500);
    } catch (err) {
      setError("Assignment failed");
    } finally {
      setSaving(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Assign Users</h1>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded">
          {success}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}

      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">User</th>
              <th className="p-3">View</th>
              <th className="p-3">Download</th>
              <th className="p-3">Update</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-3">
                  {u.firstName} {u.lastName} ({u.role})
                </td>

                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={permissions[u._id]?.view || false}
                    onChange={() => togglePermission(u._id, "view")}
                  />
                </td>

                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={permissions[u._id]?.download || false}
                    onChange={() => togglePermission(u._id, "download")}
                  />
                </td>

                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={permissions[u._id]?.update || false}
                    onChange={() => togglePermission(u._id, "update")}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={saveAssignment}
        disabled={saving}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Assignment"}
      </button>
    </div>
  );
}