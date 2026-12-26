import axios from "axios";

const BASE_URL = "http://localhost:8080";


const getAllProducts = (
  keyword,
  page,
  size,
  categoryId
) => {

  return axios.get(
    `${BASE_URL}/products`,
    {
      params: {
        keyword: keyword,
        page: page,
        size: size,
        // only sent when a category is chosen
        ...(categoryId ? { categoryId } : {}),
      },
    }
  );
};


const getProductById = (id) => {

  return axios.get(
    `${BASE_URL}/products/${id}`
  );
};


export {
  getAllProducts,
  getProductById
};
