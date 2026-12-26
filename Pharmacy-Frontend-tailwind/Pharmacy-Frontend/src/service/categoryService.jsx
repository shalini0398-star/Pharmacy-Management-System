import axios from "axios";

const BASE_URL = "http://localhost:8080";

const getCategories = () => {
  return axios.get(`${BASE_URL}/categories`);
};

export { getCategories };
