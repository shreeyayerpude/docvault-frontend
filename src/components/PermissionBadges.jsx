export default function PermissionBadges({ permissions }) {
  if (!permissions) return null;

  const base =
    "px-2 py-0.5 rounded-full text-xs font-medium border";

  return (
    <div className="flex gap-2 mt-1 flex-wrap">
      <span
        className={`${base} ${
          permissions.view
            ? "bg-green-100 text-green-700 border-green-300"
            : "bg-gray-100 text-gray-400 border-gray-300"
        }`}
      >
        View
      </span>

      <span
        className={`${base} ${
          permissions.download
            ? "bg-blue-100 text-blue-700 border-blue-300"
            : "bg-gray-100 text-gray-400 border-gray-300"
        }`}
      >
        Download
      </span>

      <span
        className={`${base} ${
          permissions.update
            ? "bg-yellow-100 text-yellow-700 border-yellow-300"
            : "bg-gray-100 text-gray-400 border-gray-300"
        }`}
      >
        Update
      </span>
    </div>
  );
}