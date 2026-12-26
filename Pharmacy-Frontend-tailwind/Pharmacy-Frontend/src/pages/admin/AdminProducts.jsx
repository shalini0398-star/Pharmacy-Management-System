import { useCallback, useEffect, useState } from "react";

import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";

import { getCategories } from "../../service/categoryService";
import {
  createCategory,
  createMedicine,
  deleteMedicine,
  getAdminMedicines,
  updateMedicine,
  uploadMedicineImage,
} from "../../service/adminService";
import { getProductImage } from "../../utils/image";

const PAGE_SIZE = 10;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // backend limit: 5 MB

const emptyForm = {
  name: "",
  categoryId: "",
  price: "",
  stock: "",
  manufacturer: "",
  description: "",
  expiryDate: "",
  prescriptionRequired: false,
  available: true,
};

function Field({ label, required, hint, children }) {
  return (
    <div>
      <label className="label">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function AdminProducts() {
  const token = localStorage.getItem("authToken");

  // ---- list ----
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // ---- form ----
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // medicine being edited
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);

  // ---- new category ----
  const [newCategory, setNewCategory] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);

  // ---- messages ----
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getAdminMedicines(search, page, PAGE_SIZE, token);

      setProducts(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      console.error(err);
      setError("Unable to load products");
    } finally {
      setLoading(false);
    }
  }, [search, page, token]);

  const loadCategories = useCallback(async () => {
    try {
      const response = await getCategories();
      setCategories(response.data ?? []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCategories();
  }, [loadCategories]);

  // ---------------- form helpers ----------------

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview(null);
  };

  const openAdd = () => {
    setError("");
    setSuccess("");
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview(null);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEdit = (medicine) => {
    setError("");
    setSuccess("");
    setEditing(medicine);

    setForm({
      name: medicine.name ?? "",
      categoryId: medicine.category?.id ?? "",
      price: medicine.price ?? "",
      stock: medicine.stock ?? "",
      manufacturer: medicine.manufacturer ?? "",
      description: medicine.description ?? "",
      expiryDate: medicine.expiryDate ?? "",
      prescriptionRequired: Boolean(medicine.prescriptionRequired),
      available: (medicine.saleStatus ?? "AVAILABLE") === "AVAILABLE",
    });

    setImageFile(null);
    setImagePreview(getProductImage(medicine));
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setError("Only JPEG, PNG and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAddCategory = async () => {
    const name = newCategory.trim();

    if (!name) {
      return;
    }

    setAddingCategory(true);
    setError("");

    try {
      const response = await createCategory(name, token);

      await loadCategories();

      setForm((prev) => ({ ...prev, categoryId: response.data.id }));
      setNewCategory("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add category");
    } finally {
      setAddingCategory(false);
    }
  };

  // ---------------- save ----------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim()) {
      setError("Medicine name is required.");
      return;
    }

    if (!form.categoryId) {
      setError("Please choose a category.");
      return;
    }

    if (!(price > 0)) {
      setError("Price must be greater than 0.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number (0 or more).");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      stock,
      manufacturer: form.manufacturer.trim(),
      prescriptionRequired: form.prescriptionRequired,
      expiryDate: form.expiryDate || null,
      saleStatus: form.available ? "AVAILABLE" : "UNAVAILABLE",
      // keep the current image when editing (PUT replaces the whole record)
      imageUrl: editing?.imageUrl ?? null,
      category: { id: Number(form.categoryId) },
    };

    setSaving(true);

    try {
      const response = editing
        ? await updateMedicine(editing.id, payload, token)
        : await createMedicine(payload, token);

      if (imageFile) {
        try {
          await uploadMedicineImage(response.data.id, imageFile, token);
        } catch (err) {
          setError(
            `Medicine saved, but the image could not be uploaded: ${
              err.response?.data?.message || err.message
            }`
          );
          await loadProducts();
          setSaving(false);
          return;
        }
      }

      setSuccess(editing ? "Medicine updated." : "Medicine added.");
      closeForm();
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.response?.status === 403
            ? "You do not have permission to do this."
            : "Unable to save medicine")
      );
    } finally {
      setSaving(false);
    }
  };

  // ---------------- delete ----------------

  const handleDelete = async (medicine) => {
    if (!window.confirm(`Delete "${medicine.name}"? This cannot be undone.`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await deleteMedicine(medicine.id, token);

      setSuccess("Medicine deleted.");
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.status === 409
          ? "This medicine is in a customer's cart, so it can't be deleted. Untick 'Available for sale' to hide it instead."
          : err.response?.data?.message || "Unable to delete medicine"
      );
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();

    setPage(0);
    setSearch(keyword.trim());
  };

  // ---------------- render ----------------

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearch} role="search" className="flex w-full max-w-sm">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search products by name"
            className="input rounded-r-none border-r-0"
          />
          <button type="submit" className="btn btn-primary rounded-l-none">
            Search
          </button>
        </form>

        {!showForm && (
          <button type="button" onClick={openAdd} className="btn btn-primary">
            <i className="bx bx-plus text-lg"></i>
            Add Product
          </button>
        )}
      </div>

      {error && <Alert className="mb-4">{error}</Alert>}
      {success && (
        <Alert type="success" className="mb-4">
          {success}
        </Alert>
      )}

      {/* ================= ADD / EDIT FORM ================= */}
      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 p-5 sm:p-6">
          <h2 className="text-lg font-semibold">
            {editing ? `Edit: ${editing.name}` : "Add a new medicine"}
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Medicine name" required>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="input"
                placeholder="e.g. Paracetamol 500mg"
                required
              />
            </Field>

            <Field label="Category" required>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <div className="mt-2 flex gap-2">
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="input py-1.5"
                  placeholder="Or add a new category"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  disabled={addingCategory || !newCategory.trim()}
                  className="btn btn-ghost btn-sm"
                >
                  {addingCategory ? <Spinner className="size-3" /> : "Add"}
                </button>
              </div>
            </Field>

            <Field label="Price (₹)" required>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                className="input"
                required
              />
            </Field>

            <Field label="Stock (quantity available)" required>
              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                className="input"
                required
              />
            </Field>

            <Field label="Manufacturer">
              <input
                name="manufacturer"
                value={form.manufacturer}
                onChange={handleChange}
                className="input"
                placeholder="e.g. ABC Pharma"
              />
            </Field>

            <Field label="Expiry date">
              <input
                name="expiryDate"
                type="date"
                value={form.expiryDate}
                onChange={handleChange}
                className="input"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Description">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  maxLength={2000}
                  className="input"
                  placeholder="What is this medicine used for?"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field
                label="Image"
                hint="JPEG, PNG or WebP, up to 5 MB."
              >
                <div className="flex items-center gap-4">
                  <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background dark:border-white/10 dark:bg-dark-bg">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="size-full object-contain"
                      />
                    ) : (
                      <i className="bx bx-image text-3xl text-muted"></i>
                    )}
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20"
                  />
                </div>
              </Field>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="prescriptionRequired"
                checked={form.prescriptionRequired}
                onChange={handleChange}
                className="size-4 accent-primary"
              />
              Prescription required (shows an Rx tag)
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
                className="size-4 accent-primary"
              />
              Available for sale
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Spinner className="size-4" />
                  Saving...
                </>
              ) : editing ? (
                "Save Changes"
              ) : (
                "Add Medicine"
              )}
            </button>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="btn btn-ghost"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* ================= PRODUCT LIST ================= */}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-border text-xs text-muted uppercase dark:border-white/10">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border dark:divide-white/10">
            {loading && (
              <tr>
                <td colSpan="6" className="px-4 py-10 text-center text-muted">
                  <Spinner className="size-6 text-primary" />
                </td>
              </tr>
            )}

            {!loading && products.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-10 text-center text-muted">
                  No products found.
                </td>
              </tr>
            )}

            {!loading &&
              products.map((product) => {
                const image = getProductImage(product);
                const available =
                  (product.saleStatus ?? "AVAILABLE") === "AVAILABLE";

                return (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background dark:bg-dark-bg">
                          {image ? (
                            <img
                              src={image}
                              alt=""
                              className="size-full object-contain"
                            />
                          ) : (
                            <i className="bx bx-capsule text-2xl text-muted"></i>
                          )}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate font-medium">{product.name}</p>
                          {product.manufacturer && (
                            <p className="truncate text-xs text-muted">
                              {product.manufacturer}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">{product.category?.name ?? "-"}</td>

                    <td className="px-4 py-3">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>

                    <td
                      className={`px-4 py-3 ${
                        product.stock <= 0 ? "font-semibold text-red-600" : ""
                      }`}
                    >
                      {product.stock}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          available
                            ? "bg-primary/10 text-primary"
                            : "bg-slate-500/10 text-muted"
                        }`}
                      >
                        {available ? "Available" : "Hidden"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="btn btn-ghost btn-sm"
                        >
                          <i className="bx bx-edit"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="btn btn-danger btn-sm"
                        >
                          <i className="bx bx-trash"></i>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            <i className="bx bx-chevron-left"></i>
            Previous
          </button>

          <span className="text-muted">
            Page {page + 1} of {totalPages}
          </span>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
            <i className="bx bx-chevron-right"></i>
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
