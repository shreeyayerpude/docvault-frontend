import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Folder, Eye, Download, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Categories() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const assignedRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [assignedDocs, setAssignedDocs] = useState([]);
  const [newDocs, setNewDocs] = useState([]);
  const [newCategory, setNewCategory] = useState("");

  /* ================= FETCH CATEGORIES ================= */
  const fetchCategories = async () => {
    const res = await fetch("http://localhost:5000/api/categories", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (!token) return;
    fetchCategories();
  }, [token]);

  /* ================= CREATE PERSONAL CATEGORY ================= */
  const createCategory = async () => {
    if (!newCategory.trim()) return;

    await fetch("http://localhost:5000/api/categories", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: newCategory }),
    });

    setNewCategory("");
    fetchCategories();
  };

  /* ================= DELETE PERSONAL CATEGORY ================= */
  const deleteCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    await fetch(`http://localhost:5000/api/categories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchCategories();
  };

  /* ================= FETCH ASSIGNED DOCS ================= */
  useEffect(() => {
    if (!token || user?.role !== "USER") return;

    fetch("http://localhost:5000/api/documents/assigned", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((docs) =>
        setAssignedDocs(Array.isArray(docs) ? docs : [])
      );
  }, [token, user?.role]);

  /* ================= LOAD NEW BADGES ================= */
  useEffect(() => {
    const unseen =
      JSON.parse(localStorage.getItem("newAssignedDocs")) || [];
    setNewDocs(unseen);
  }, []);

  /* ================= CLEAR BADGE AFTER VISIT ================= */
  useEffect(() => {
    if (location.state?.scrollToAssigned && assignedRef.current) {
      assignedRef.current.scrollIntoView({ behavior: "smooth" });

      setTimeout(() => {
        localStorage.removeItem("newAssignedDocs");
        setNewDocs([]);
      }, 1500);
    }
  }, [location.state]);

  /* ================= PERMISSIONS ================= */
  const getPermissions = (doc) => {
    const assigned = doc.assignedUsers?.find(
      (a) => String(a.user?._id || a.user) === String(user?._id)
    );

    if (!assigned) {
      return { view: false, download: false, update: false };
    }

    return {
      view: assigned.permissions?.view === true,
      download: assigned.permissions?.download === true,
      update: assigned.permissions?.update === true,
    };
  };

  /* ================= ACTIONS ================= */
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

  return (
    <div className="space-y-10">
      {/* ================= CATEGORIES ================= */}
      <div>
        <h1 className="text-2xl font-semibold mb-4">Categories</h1>

        {/* ✅ CREATE PERSONAL CATEGORY */}
        {user?.role === "USER" && (
          <div className="flex gap-3 mb-6">
            <input
              className="border p-2 rounded w-full"
              placeholder="Create personal category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button
              onClick={createCategory}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Create
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="relative bg-white p-6 rounded-xl shadow hover:shadow-md"
            >
              <div
                className="cursor-pointer"
                onClick={() =>
                  navigate(`/dashboard/categories/${cat._id}`)
                }
              >
                <Folder className="text-blue-600 mb-2" />
                <p className="font-medium">{cat.name}</p>
              </div>

              {/* ✅ DELETE ONLY OWN PERSONAL CATEGORY */}
              {cat.visibility === "personal" &&
                String(cat.createdBy) === String(user?._id) && (
                  <button
                    onClick={() => deleteCategory(cat._id)}
                    className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
            </div>
          ))}
        </div>
      </div>

      {/* ================= ASSIGNED TO ME ================= */}
      {user?.role === "USER" && (
        <div ref={assignedRef}>
          <h2 className="text-xl font-semibold mb-4">
            Assigned To Me
          </h2>

          {assignedDocs.length === 0 ? (
            <p className="text-gray-500">No documents assigned.</p>
          ) : (
            assignedDocs.map((doc) => {
              const p = getPermissions(doc);

              return (
                <div
                  key={doc._id}
                  className="flex justify-between items-center bg-white border rounded-lg px-4 py-3 mb-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {doc.originalName}
                    </span>

                    {newDocs.includes(doc._id) && (
                      <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full">
                        NEW
                      </span>
                    )}
                  </div>

                  <div className="flex gap-4 items-center">
                    <Eye
                      size={18}
                      onClick={() => p.view && handleView(doc._id)}
                      className={
                        p.view
                          ? "cursor-pointer hover:text-blue-600"
                          : "cursor-not-allowed text-gray-300"
                      }
                    />

                    <Download
                      size={18}
                      onClick={() =>
                        p.download &&
                        handleDownload(doc._id, doc.originalName)
                      }
                      className={
                        p.download
                          ? "cursor-pointer hover:text-green-600"
                          : "cursor-not-allowed text-gray-300"
                      }
                    />

                    <Pencil
                      size={18}
                      onClick={() =>
                        p.update &&
                        navigate(`/dashboard/upload?docId=${doc._id}`)
                      }
                      className={
                        p.update
                          ? "cursor-pointer hover:text-yellow-600"
                          : "cursor-not-allowed text-gray-300"
                      }
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}