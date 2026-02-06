import { useEffect, useState } from "react";
import { Eye, Download, Trash2, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function DocumentHistoryModal({ documentId, onClose }) {
  const { token } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH HISTORY ================= */
  useEffect(() => {
    if (!documentId) return;

    setLoading(true);

    fetch(`http://localhost:5000/api/documents/${documentId}/history`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setHistory(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  }, [documentId, token]);

  /* ================= ACTIONS ================= */

  // ✅ VIEW HISTORY VERSION
  const viewVersion = async (historyId) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/history/view/${historyId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  // ✅ DOWNLOAD HISTORY VERSION
  const downloadVersion = async (historyId, filename) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/history/download/${historyId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ✅ DELETE HISTORY VERSION
  const deleteVersion = async (historyId) => {
    if (!window.confirm("Delete this version permanently?")) return;

    await fetch(
      `http://localhost:5000/api/documents/history/${historyId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setHistory((prev) => prev.filter((h) => h._id !== historyId));
  };

  /* ================= UI ================= */

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg p-6 space-y-4">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Document History</h2>
          <X
            className="cursor-pointer hover:text-red-600"
            onClick={onClose}
          />
        </div>

        {/* BODY */}
        {loading ? (
          <p className="text-gray-500">Loading history...</p>
        ) : history.length === 0 ? (
          <p className="text-gray-500">No update history found.</p>
        ) : (
          <div className="space-y-3">
            {history.map((h) => (
              <div
                key={h._id}
                className="flex justify-between items-center border rounded-lg p-3"
              >
                {/* LEFT */}
                <div className="min-w-0">
                  <p className="font-medium truncate">
                    {h.originalName}
                  </p>
                  <p className="text-sm text-gray-500">
                    Updated by {h.updatedBy?.firstName || "User"} on{" "}
                    {new Date(h.updatedAt).toLocaleString()}
                  </p>
                </div>

                {/* RIGHT ICONS */}
                <div className="flex gap-3 items-center">
                  <Eye
                    size={18}
                    className="cursor-pointer hover:text-blue-600"
                    title="View"
                    onClick={() => viewVersion(h._id)}
                  />
                  <Download
                    size={18}
                    className="cursor-pointer hover:text-green-600"
                    title="Download"
                    onClick={() =>
                      downloadVersion(h._id, h.originalName)
                    }
                  />
                  <Trash2
                    size={18}
                    className="cursor-pointer hover:text-red-600"
                    title="Delete"
                    onClick={() => deleteVersion(h._id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}