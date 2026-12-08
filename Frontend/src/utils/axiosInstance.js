import axios from "axios";
import { API_PATH, BASE_URL } from "./apiPath";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401 && error.config?.url !== API_PATH.AUTH.GET_PROFILE) {
        window.location.href = "/login";
      } else if (error.response.status === 500) {
        console.error("Server Error, Please Try Again Later");
      }
    } else if (error.code === "ECONNABORTED") {
      console.error("Request Timeout, Please Try Again Later");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
