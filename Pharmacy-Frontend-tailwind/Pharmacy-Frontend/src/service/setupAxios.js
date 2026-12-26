import axios from "axios";

// When the server says "401" for a logged-in user the login has expired
// (tokens last 1 hour). Remove the token and tell the app to sign the user out.
// A wrong password on the login form is also a 401, so /authenticate is skipped.
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? "";

    if (
      error.response?.status === 401 &&
      !url.includes("/authenticate") &&
      localStorage.getItem("authToken")
    ) {
      localStorage.removeItem("authToken");
      window.dispatchEvent(new Event("auth:expired"));
    }

    return Promise.reject(error);
  }
);
