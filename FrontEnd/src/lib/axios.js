// src/lib/axios.js
import axios from "axios";
import BASE_URL from "./baseUrl";

const api = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
