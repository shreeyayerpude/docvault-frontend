import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Users,
  UserPlus,
  Trash2,
  Pencil,
  FolderPlus,
  Folder,
} from "lucide-react";

export default function Master() {
  const { user, token } = useAuth();

  const isAdmin = user?.role === "ADMIN";

  /* ================= USERS ================= */
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "USER",
  });

  /* ================= CATEGORIES ================= */
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");

  /* ================= FETCH USERS ================= */
  const fetchUsers = useCallback(async () => {
    const res = await fetch("http://localhost:5000/api/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUsers(await res.json());
  }, [token]);

  /* ================= FETCH CATEGORIES ================= */
  const fetchCategories = useCallback(async () => {
    const res = await fetch("http://localhost:5000/api/categories", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setCategories(await res.json());
  }, [token]);

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
      fetchCategories();
    }
  }, [isAdmin, fetchUsers, fetchCategories]);

  /* ================= USER ACTIONS ================= */
  const submitUser = async () => {
    const url = editingUserId
      ? `http://localhost:5000/api/users/${editingUserId}`
      : "http://localhost:5000/api/users";

    const method = editingUserId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(userForm),
    });

    setUserForm({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: "USER",
    });

    setEditingUserId(null);
    fetchUsers();
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete user?")) return;

    await fetch(`http://localhost:5000/api/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchUsers();
  };

  /* ================= CATEGORY ACTIONS ================= */
  const addCategory = async () => {
    if (!categoryName.trim()) return;

    await fetch("http://localhost:5000/api/categories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: categoryName }),
    });

    setCategoryName("");
    fetchCategories();
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Delete category?")) return;

    await fetch(`http://localhost:5000/api/categories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchCategories();
  };

  if (!isAdmin) {
    return (
      <div className="text-gray-600 text-lg">
        You don’t have access to Master.
      </div>
    );
  }

  return (
    <div className="space-y-12">

      {/* ================= USER MASTER ================= */}
      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
          <Users size={20} /> User Management
        </h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <input className="border p-2 rounded" placeholder="First Name"
            value={userForm.firstName}
            onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })} />

          <input className="border p-2 rounded" placeholder="Last Name"
            value={userForm.lastName}
            onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })} />

          <input className="border p-2 rounded" placeholder="Email"
            value={userForm.email}
            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />

          {!editingUserId && (
            <input type="password" className="border p-2 rounded"
              placeholder="Password"
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
          )}

          <select className="border p-2 rounded"
            value={userForm.role}
            onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        <button
          onClick={submitUser}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <UserPlus size={16} />
          {editingUserId ? "Update User" : "Create User"}
        </button>

        <table className="w-full mt-6 border rounded overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">Role</th>
              <th className="p-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-2">{u.firstName} {u.lastName}</td>
                <td className="p-2">{u.role}</td>
                <td className="p-2">
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => {
                        setEditingUserId(u._id);
                        setUserForm({ ...u, password: "" });
                      }}
                      className="p-2 rounded hover:bg-gray-100 text-blue-600"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteUser(u._id)}
                      className="p-2 rounded hover:bg-red-50 text-red-600"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* ================= CATEGORY MASTER ================= */}
      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
          <Folder size={20} /> Category Management
        </h2>

        <div className="flex gap-3 mb-4">
          <input
            className="border p-2 rounded w-full"
            placeholder="New Category"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
          />
          <button
            onClick={addCategory}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded flex items-center gap-2"
          >
            <FolderPlus size={16} /> Add
          </button>
        </div>

        <ul className="space-y-2">
          {categories.map((c) => (
            <li
              key={c._id}
              className="flex justify-between items-center border p-3 rounded"
            >
              {c.name}
              <button
                onClick={() => deleteCategory(c._id)}
                className="p-2 rounded hover:bg-red-50 text-red-600"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}