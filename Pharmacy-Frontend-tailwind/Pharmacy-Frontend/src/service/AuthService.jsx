import axios from "axios";

const BASE_URL = "http://localhost:8080";

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

const registerUser = (userData) => {
  return axios.post(`${BASE_URL}/register`, userData);
};

const loginUser = (credentials) => {
  return axios.post(`${BASE_URL}/authenticate`, credentials);
};

const getCurrentUser = (token) => {
  return axios.get(`${BASE_URL}/users/me`, authHeader(token));
};

// Edit name, email, mobile number and address
const updateProfile = (data, token) => {
  return axios.put(`${BASE_URL}/users/me`, data, authHeader(token));
};

const changePassword = (data, token) => {
  return axios.put(`${BASE_URL}/users/me/password`, data, authHeader(token));
};

// Tells if a username / email / mobile number is already registered
const checkAvailability = (params) => {
  return axios.get(`${BASE_URL}/users/check`, { params });
};

export {
  changePassword,
  checkAvailability,
  getCurrentUser,
  loginUser,
  registerUser,
  updateProfile,
};
