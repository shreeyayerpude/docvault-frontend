import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Eye, Download, Pencil } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function SearchResults() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("q");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) return;

    setLoading(true);

    fetch(
      `http://localhost:5000/api/documents/search?q=${encodeURIComponent(
        query
      )}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
      .then((res) => res.json())
      .then((data) =>
        setResults(Array.isArray(data) ? data : [])
      )
      .finally(() => setLoading(false));
  }, [query, token]);

  if (loading) return <p className="text-gray-500">Searching…</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">
        Search results for “{query}”
      </h1>

      {results.length === 0 ? (
        <p className="text-gray-500">No documents found.</p>
      ) : (
        results.map((doc) => (
          <div
            key={doc._id}
            className="bg-white border rounded-lg p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-medium">{doc.originalName}</p>
              <p className="text-sm text-gray-500">
                Category: {doc.category?.name || "—"}
              </p>
            </div>

            <div className="flex gap-4">
              <Eye
                size={18}
                className="cursor-pointer hover:text-blue-600"
                onClick={() =>
                  window.open(
                    `http://localhost:5000/api/documents/${doc._id}/view`,
                    "_blank"
                  )
                }
              />

              <Download
                size={18}
                className="cursor-pointer hover:text-green-600"
                onClick={() =>
                  window.open(
                    `http://localhost:5000/api/documents/${doc._id}/download`,
                    "_blank"
                  )
                }
              />

              <Pencil
                size={18}
                className="cursor-pointer hover:text-yellow-600"
                onClick={() =>
                  navigate(`/dashboard/upload?docId=${doc._id}`)
                }
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}