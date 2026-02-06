import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Eye, Download } from "lucide-react";

export default function Profile() {
  const { token, user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ONLY USER UPLOADED DOCS ================= */
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/documents/all", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        // 🧠 ONLY documents uploaded by this user
        const uploadedByMe = Array.isArray(data)
          ? data.filter(
              (doc) =>
                String(doc.user) === String(user?._id)
            )
          : [];

        setDocuments(uploadedByMe);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token, user]);

  /* ================= VIEW ================= */
  const handleView = async (id) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/${id}/view`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  /* ================= DOWNLOAD ================= */
  const handleDownload = async (id, name) => {
    const res = await fetch(
      `http://localhost:5000/api/documents/${id}/download`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* ================= USER INFO ================= */}
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-2">Profile</h2>
        <p>
          <b>Name:</b> {user?.firstName} {user?.lastName}
        </p>
        <p>
          <b>Email:</b> {user?.email}
        </p>
        <p>
          <b>Role:</b> {user?.role}
        </p>
      </div>

      {/* ================= UPLOADED DOCUMENTS ONLY ================= */}
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-4">
          My Uploaded Documents
        </h2>

        {documents.length === 0 ? (
          <p className="text-gray-500">
            You have not uploaded any documents.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc._id}
                className="flex items-center justify-between border rounded px-4 py-3"
              >
                <div>
                  <p className="font-medium">
                    {doc.originalName}
                  </p>
                  <p className="text-sm text-gray-500">
                    Uploaded on{" "}
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-4 text-gray-600">
                  <Eye
                    size={18}
                    className="cursor-pointer hover:text-blue-600"
                    title="View"
                    onClick={() => handleView(doc._id)}
                  />

                  <Download
                    size={18}
                    className="cursor-pointer hover:text-green-600"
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
      </div>
    </div>
  );
}