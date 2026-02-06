import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useSearchParams } from "react-router-dom";

export default function Upload() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();

  const docId = searchParams.get("docId");
  const isEditMode = Boolean(docId);

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  /* ================= FETCH CATEGORIES ================= */
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/api/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setCategories([]);
    }
  }, [token]);

  /* ================= FETCH DOCUMENT (EDIT MODE) ================= */
  const fetchDocumentForEdit = useCallback(async () => {
    if (!docId) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/documents/${docId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();

      if (res.ok) {
        setSelectedCategory(data.category?._id || "");
      } else {
        setMessage(data.message || "Failed to load document");
        setMessageType("error");
      }
    } catch {
      setMessage("Failed to load document");
      setMessageType("error");
    }
  }, [docId, token]);

  /* ================= INIT ================= */
  useEffect(() => {
    if (!token) return;
    fetchCategories();
    if (isEditMode) fetchDocumentForEdit();
  }, [token, isEditMode, fetchCategories, fetchDocumentForEdit]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    setMessage("");
    setMessageType("");

    if (!selectedCategory) {
      setMessage("Please select a category");
      setMessageType("warning");
      return;
    }

    if (!file && !isEditMode) {
      setMessage("Please select a file");
      setMessageType("warning");
      return;
    }

    if (isEditMode && !file) {
      setMessage("Please select a new file to update");
      setMessageType("warning");
      return;
    }

    const formData = new FormData();
    if (file) formData.append("file", file);
    formData.append("category", selectedCategory);

    try {
      setLoading(true);

      const res = await fetch(
        isEditMode
          ? `http://localhost:5000/api/documents/${docId}`
          : "http://localhost:5000/api/documents/upload",
        {
          method: isEditMode ? "PUT" : "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Operation failed");
        setMessageType("error");
        return;
      }

      setMessage(
        isEditMode
          ? "Document updated successfully ✅"
          : "Document uploaded successfully ✅"
      );
      setMessageType("success");

      setFile(null);
      if (!isEditMode) setSelectedCategory("");
    } catch {
      setMessage("Something went wrong");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-semibold">
        {isEditMode ? "Update Document" : "Upload Document"}
      </h1>

      {message && (
        <div
          className={`p-3 rounded border text-sm ${
            messageType === "success"
              ? "bg-green-50 text-green-700 border-green-200"
              : messageType === "warning"
              ? "bg-yellow-50 text-yellow-700 border-yellow-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {message}
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border p-2 w-full rounded"
        >
          <option value="">-- Select Category --</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded disabled:opacity-50"
        >
          {loading
            ? "Processing..."
            : isEditMode
            ? "Update"
            : "Upload"}
        </button>
      </div>
    </div>
  );
}