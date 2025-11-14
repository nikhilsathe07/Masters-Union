// src/utils/api.js
import axios from "axios";

// Create an Axios instance
const API_BASE_URL = "http://localhost:5000/api/v1"; // Replace with your backend URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); // Or get from Redux state
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiration (optional, often handled in authSlice)
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       // Dispatch logout action
//       // store.dispatch(logout());
//       // Redirect to login
//       // window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }
// );

export default api;
