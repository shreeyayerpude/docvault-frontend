import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DocumentCard from "../../components/cards/DocumentCard";
import DocumentHistoryModal from "../../components/common/DocumentHistoryModal";

export default function CategoryDocuments() {
  const { categoryId } = useParams();
  const { token } = useAuth();

  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState([]);

  const [historyDocId, setHistoryDocId] = useState(null);

  /* ================= FETCH DOCUMENTS ================= */
  useEffect(() => {
    if (!token || !categoryId) return;

    setLoading(true);
    fetch(`http://localhost:5000/api/documents/category/${categoryId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setDocs(Array.isArray(data) ? data : []))
      .catch(() => setDocs([]))
      .finally(() => setLoading(false));
  }, [categoryId, token]);

  /* ================= SELECT ================= */
  const toggleSelect = (id) => {
    setSelectedDocs((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  /* ================= BULK DELETE ================= */
  const deleteSelected = async () => {
    if (selectedDocs.length === 0) {
      alert("Select at least one document");
      return;
    }

    if (!window.confirm("Delete selected documents permanently?")) return;

    await fetch("http://localhost:5000/api/documents/bulk-delete", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ documentIds: selectedDocs }),
    });

    setDocs((prev) =>
      prev.filter((d) => !selectedDocs.includes(d._id))
    );

    setSelectedDocs([]);
    setDeleteMode(false);
  };

  /* ================= VIEW / DOWNLOAD ================= */
  const handleView = async (docId) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/${docId}/view`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const blob = await res.blob();
    window.open(URL.createObjectURL(blob), "_blank");
  };

  const handleDownload = async (docId, name) => {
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

  /* ================= UI ================= */
  if (loading) {
    return <p className="text-gray-500">Loading documents...</p>;
  }

  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Documents</h2>

      {/* 🔴 DELETE CONTROLS (ADMIN + USER) */}
      <div className="flex gap-3 mb-4">
        {!deleteMode ? (
          <button
            className="bg-red-600 text-white px-4 py-2 rounded"
            onClick={() => setDeleteMode(true)}
          >
            Delete Documents
          </button>
        ) : (
          <>
            <button
              className="bg-red-600 text-white px-4 py-2 rounded"
              onClick={deleteSelected}
            >
              Delete Selected
            </button>

            <button
              className="border px-4 py-2 rounded"
              onClick={() => {
                setDeleteMode(false);
                setSelectedDocs([]);
              }}
            >
              Cancel
            </button>
          </>
        )}
      </div>

      {docs.length === 0 ? (
        <p className="text-gray-500">No documents found.</p>
      ) : (
        <div className="space-y-3">
          {docs.map((doc) => (
            <DocumentCard
              key={doc._id}
              doc={doc}
              deleteMode={deleteMode}
              selected={selectedDocs.includes(doc._id)}
              onSelect={() => toggleSelect(doc._id)}
              onView={() => handleView(doc._id)}
              onDownload={() =>
                handleDownload(doc._id, doc.originalName)
              }
              onHistory={() => setHistoryDocId(doc._id)}
            />
          ))}
        </div>
      )}

      {/* HISTORY MODAL */}
      {historyDocId && (
        <DocumentHistoryModal
          documentId={historyDocId}
          onClose={() => setHistoryDocId(null)}
        />
      )}
    </>
  );
}