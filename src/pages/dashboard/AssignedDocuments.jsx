import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import DocumentCard from "../../components/cards/DocumentCard";

export default function AssignedDocuments() {
  const { token } = useAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/documents/assigned", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setDocs(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p>Loading assigned documents...</p>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Assigned Documents</h2>

      {docs.length === 0 ? (
        <p className="text-gray-500">No assigned documents.</p>
      ) : (
        docs.map((doc) => (
          <DocumentCard key={doc._id} doc={doc} />
        ))
      )}
    </div>
  );
}