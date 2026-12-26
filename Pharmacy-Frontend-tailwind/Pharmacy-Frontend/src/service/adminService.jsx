import axios from "axios";

const BASE_URL = "http://localhost:8080";

const auth = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

// ---------------- DASHBOARD ----------------

const getAdminStats = (token) =>
  axios.get(`${BASE_URL}/admin/stats`, auth(token));

// ---------------- ORDERS ----------------

const getAdminOrders = (token) =>
  axios.get(`${BASE_URL}/admin/orders`, auth(token));

const updateOrderStatus = (id, status, token) =>
  axios.put(`${BASE_URL}/admin/orders/${id}/status`, { status }, auth(token));

// ---------------- MESSAGES ----------------

const getAdminMessages = (token) =>
  axios.get(`${BASE_URL}/admin/messages`, auth(token));

const deleteAdminMessage = (id, token) =>
  axios.delete(`${BASE_URL}/admin/messages/${id}`, auth(token));

// ---------------- PRODUCTS ----------------

// every medicine, including the ones hidden from the store
const getAdminMedicines = (keyword, page, size, token) =>
  axios.get(`${BASE_URL}/admin/medicines`, {
    ...auth(token),
    params: { keyword, page, size },
  });

const createMedicine = (medicine, token) =>
  axios.post(`${BASE_URL}/medicines`, medicine, auth(token));

const updateMedicine = (id, medicine, token) =>
  axios.put(`${BASE_URL}/medicines/${id}`, medicine, auth(token));

const deleteMedicine = (id, token) =>
  axios.delete(`${BASE_URL}/medicines/${id}`, auth(token));

const uploadMedicineImage = (id, file, token) => {
  const formData = new FormData();
  formData.append("image", file);

  return axios.post(`${BASE_URL}/medicines/${id}/image`, formData, auth(token));
};

const createCategory = (name, token) =>
  axios.post(`${BASE_URL}/categories`, { name }, auth(token));

export {
  createCategory,
  createMedicine,
  deleteAdminMessage,
  deleteMedicine,
  getAdminMedicines,
  getAdminMessages,
  getAdminOrders,
  getAdminStats,
  updateMedicine,
  updateOrderStatus,
  uploadMedicineImage,
};
