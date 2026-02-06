import { useNavigate } from "react-router-dom";

export default function CategoryCard({ c }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/dashboard/categories/${c._id}`)}
      className="cursor-pointer bg-gray-100 border rounded-xl p-6
                 hover:shadow-md transition"
    >
      <h3 className="font-medium">{c.name}</h3>
      <p className="text-gray-500">{c.count} documents</p>
    </div>
  );
}