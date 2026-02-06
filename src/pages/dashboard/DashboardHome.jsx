import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { FiEye, FiDownload } from "react-icons/fi";

export default function DashboardHome() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH DASHBOARD DATA ================= */
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/documents/dashboard", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setCategories(
          Array.isArray(data.categories) ? data.categories : []
        );
        setRecent(Array.isArray(data.recent) ? data.recent : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  /* ================= VIEW ================= */
  const handleView = async (docId) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/${docId}/view`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  /* ================= DOWNLOAD ================= */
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

  if (loading) {
    return <p className="text-gray-500">Loading dashboard...</p>;
  }

  return (
    <>
      <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>

      {/* ================= CATEGORY CARDS ================= */}
      {categories.length === 0 ? (
        <div className="bg-white p-6 rounded-lg text-gray-500">
          No documents yet. Upload your first document 📂
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((c) => (
            <div
              key={c.categoryId}
              onClick={() =>
                navigate(`/dashboard/categories/${c.categoryId}`)
              }
              className="bg-white p-6 rounded-xl shadow cursor-pointer hover:shadow-lg transition"
            >
              <h3 className="font-semibold text-lg">
                {c.categoryName}
              </h3>
              <p className="text-sm text-gray-600">
                {c.count} document{c.count !== 1 && "s"}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ================= RECENT UPLOADS ================= */}
      <h2 className="text-xl font-semibold mt-10 mb-4">
        Recent Uploads
      </h2>

      {recent.length === 0 ? (
        <p className="text-gray-500">No recent uploads</p>
      ) : (
        <div className="space-y-3">
          {recent.map((doc) => (
            <div
              key={doc._id}
              className="bg-white p-4 rounded-lg flex justify-between items-center"
            >
              <div>
                <p className="font-medium">{doc.originalName}</p>
                <p className="text-sm text-gray-500">
                  Uploaded on{" "}
                  {new Date(doc.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* ACTIONS */}
              <div className="flex gap-4">
                <FiEye
                  size={20}
                  className="cursor-pointer text-gray-600 hover:text-blue-600"
                  title="View"
                  onClick={() => handleView(doc._id)}
                />
                <FiDownload
                  size={20}
                  className="cursor-pointer text-gray-600 hover:text-green-600"
                  title="Download"
                  onClick={() =>
                    handleDownload(doc._id, doc.originalName)
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}