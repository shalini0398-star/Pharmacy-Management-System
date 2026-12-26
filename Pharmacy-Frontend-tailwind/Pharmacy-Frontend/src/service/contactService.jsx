import axios from "axios";

const BASE_URL = "http://localhost:8080";

// Public: sends a message from the Contact Us form
const sendContactMessage = (data) => {
  return axios.post(`${BASE_URL}/contact`, data);
};

export { sendContactMessage };
