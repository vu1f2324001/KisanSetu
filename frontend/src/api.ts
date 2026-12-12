
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://kisansetu-backend-opd7.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = api.defaults.headers.common.Authorization;

  if (token) {
    config.headers.Authorization = token;
  }

  return config;
});

export default api;
