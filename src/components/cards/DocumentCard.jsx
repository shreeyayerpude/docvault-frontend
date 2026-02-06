import { Eye, Download, Pencil, UserPlus, History } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function DocumentCard({
  doc,
  deleteMode,
  selected,
  onSelect,
  onView,
  onDownload,
  onHistory,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="flex justify-between items-center bg-white border rounded-lg px-4 py-3">
      {/* LEFT */}
      <div className="flex items-start gap-3 min-w-0">
        {deleteMode && (
          <input
            type="checkbox"
            checked={selected}
            onChange={onSelect}
            className="mt-1"
          />
        )}

        <div className="min-w-0">
          <p className="font-medium truncate">
            {doc.originalName || "Untitled Document"}
          </p>
          <p className="text-sm text-gray-500">
            Uploaded on{" "}
            {doc.createdAt
              ? new Date(doc.createdAt).toLocaleDateString()
              : "—"}
          </p>
        </div>
      </div>

      {/* RIGHT ICONS */}
      {!deleteMode && (
        <div className="flex gap-4 items-center">
          <Eye
            size={18}
            title="View"
            className="cursor-pointer hover:text-blue-600"
            onClick={onView}
          />

          <Download
            size={18}
            title="Download"
            className="cursor-pointer hover:text-green-600"
            onClick={onDownload}
          />

          <Pencil
            size={18}
            title="Update"
            className="cursor-pointer hover:text-yellow-600"
            onClick={() =>
              navigate(`/dashboard/upload?docId=${doc._id}`)
            }
          />

          <History
            size={18}
            title="Update history"
            className="cursor-pointer hover:text-indigo-600"
            onClick={onHistory}
          />

          {user?.role === "ADMIN" && (
            <UserPlus
              size={18}
              title="Assign users"
              className="cursor-pointer hover:text-purple-600"
              onClick={() =>
                navigate(`/dashboard/assign/${doc._id}`)
              }
            />
          )}
        </div>
      )}
    </div>
  );
}