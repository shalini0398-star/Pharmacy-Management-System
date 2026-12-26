import axios from "axios";

const BASE_URL = "http://localhost:8080";


const getMyOrders = (token) => {

  return axios.get(
    `${BASE_URL}/orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};


const getOrderById = (
  orderId,
  token
) => {

  return axios.get(
    `${BASE_URL}/orders/${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};


// Cancel your own Cash on Delivery order (only while it is still PENDING)
const cancelOrder = (orderId, token) => {

  return axios.put(
    `${BASE_URL}/orders/${orderId}/cancel`,
    null,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};


export {
    cancelOrder,
    getMyOrders,
    getOrderById
};
