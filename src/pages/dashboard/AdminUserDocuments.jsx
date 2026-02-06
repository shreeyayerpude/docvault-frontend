import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Eye,
  Download,
  UserPlus,
  UserMinus,
  UserCog,
  Pencil,
  Trash2,
  History,
} from "lucide-react";

import DocumentHistoryModal from "../../components/common/DocumentHistoryModal";

export default function AdminUserDocuments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [uploaded, setUploaded] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [loading, setLoading] = useState(true);

  const [historyDocId, setHistoryDocId] = useState(null);

  /* ================= FETCH USER DOCUMENTS ================= */
  useEffect(() => {
    if (!userId || !token) return;

    setLoading(true);

    fetch(`http://localhost:5000/api/documents/admin/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setUploaded(Array.isArray(data.uploaded) ? data.uploaded : []);
        setAssigned(Array.isArray(data.assigned) ? data.assigned : []);
      })
      .catch((err) => console.error("Fetch error:", err))
      .finally(() => setLoading(false));
  }, [userId, token]);

  /* ================= ACTIONS ================= */

  const viewDoc = async (docId) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/${docId}/view`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const blob = await res.blob();
    window.open(URL.createObjectURL(blob), "_blank");
  };

  const downloadDoc = async (docId, name) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/${docId}/download`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
  };

  const deleteDocument = async (docId) => {
    if (!window.confirm("Delete this document permanently?")) return;

    await fetch(`http://localhost:5000/api/documents/${docId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setUploaded((prev) => prev.filter((d) => d._id !== docId));
  };

  const removeAssignment = async (docId) => {
    if (!window.confirm("Remove assignment from this user?")) return;

    await fetch(
      `http://localhost:5000/api/documents/${docId}/assign/${userId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setAssigned((prev) => prev.filter((d) => d._id !== docId));
  };

  if (loading) {
    return <p className="text-gray-500">Loading documents...</p>;
  }

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-semibold">User Documents</h1>

      {/* ================= UPLOADED DOCUMENTS ================= */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Uploaded Documents</h2>

        {uploaded.length === 0 ? (
          <p className="text-gray-500">No uploaded documents</p>
        ) : (
          <div className="space-y-3">
            {uploaded.map((doc) => (
              <div
                key={doc._id}
                className="bg-white border rounded-lg p-4 flex justify-between items-center"
              >
                <div>
  <p className="font-medium">{doc.originalName}</p>
  <p className="text-sm text-gray-500">
    Category: {doc.category?.name}
  </p>
  <p className="text-xs text-gray-400">
    Uploaded on{" "}
    {doc.createdAt
      ? new Date(doc.createdAt).toLocaleString()
      : "—"}
  </p>
</div>

                <div className="flex gap-4 items-center">
                  <Eye
                    size={18}
                    className="cursor-pointer hover:text-blue-600"
                    onClick={() => viewDoc(doc._id)}
                  />
                  <Download
                    size={18}
                    className="cursor-pointer hover:text-green-600"
                    onClick={() =>
                      downloadDoc(doc._id, doc.originalName)
                    }
                  />
                  <History
                    size={18}
                    className="cursor-pointer hover:text-indigo-600"
                    title="Edit history"
                    onClick={() => setHistoryDocId(doc._id)}
                  />
                  <UserPlus
                    size={18}
                    className="cursor-pointer hover:text-purple-600"
                    title="Assign / Reassign"
                    onClick={() =>
                      navigate(`/dashboard/assign/${doc._id}`)
                    }
                  />
                  <Pencil
                    size={18}
                    className="cursor-pointer hover:text-yellow-600"
                    title="Edit"
                    onClick={() =>
                      navigate(`/dashboard/upload?docId=${doc._id}`)
                    }
                  />
                  <Trash2
                    size={18}
                    className="cursor-pointer hover:text-red-600"
                    title="Delete"
                    onClick={() => deleteDocument(doc._id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================= ASSIGNED DOCUMENTS ================= */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Assigned Documents</h2>

        {assigned.length === 0 ? (
          <p className="text-gray-500">No assigned documents</p>
        ) : (
          <div className="space-y-3">
            {assigned.map((doc) => (
              <div
                key={doc._id}
                className="bg-white border rounded-lg p-4 flex justify-between items-center"
              >
                <div>
  <p className="font-medium">{doc.originalName}</p>

  <p className="text-sm text-gray-500">
    Uploaded by: {doc.user?.firstName} {doc.user?.lastName}
  </p>

  <p className="text-xs text-gray-400">
    Assigned on{" "}
    {doc.assignedAt
      ? new Date(doc.assignedAt).toLocaleString()
      : doc.createdAt
      ? new Date(doc.createdAt).toLocaleString()
      : "—"}
  </p>
</div>

                <div className="flex gap-4 items-center">
                  <Eye
                    size={18}
                    className="cursor-pointer hover:text-blue-600"
                    onClick={() => viewDoc(doc._id)}
                  />
                  <Download
                    size={18}
                    className="cursor-pointer hover:text-green-600"
                    onClick={() =>
                      downloadDoc(doc._id, doc.originalName)
                    }
                  />
                  <History
                    size={18}
                    className="cursor-pointer hover:text-indigo-600"
                    title="Edit history"
                    onClick={() => setHistoryDocId(doc._id)}
                  />
                  <UserCog
                    size={18}
                    className="cursor-pointer hover:text-purple-600"
                    title="Reassign"
                    onClick={() =>
                      navigate(`/dashboard/assign/${doc._id}`)
                    }
                  />
                  <UserMinus
                    size={18}
                    className="cursor-pointer hover:text-red-600"
                    title="Unassign"
                    onClick={() => removeAssignment(doc._id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================= HISTORY MODAL ================= */}
      {historyDocId && (
        <DocumentHistoryModal
          documentId={historyDocId}
          onClose={() => setHistoryDocId(null)}
        />
      )}
    </div>
  );
}