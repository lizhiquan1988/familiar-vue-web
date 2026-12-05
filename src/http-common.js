import axios from "axios";

const http = axios.create({
  baseURL: "https://www.mimamaori.tech/",
  // baseURL: "http://192.168.11.16:8080/",
  headers: {
    "Content-type": "application/json",
    // "Access-Control-Allow-Origin": "https://www.mimamaori.tech",
    // "Access-Control-Allow-Methods": "POST, PUT, PATCH, GET, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "*",
  }
});

http.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

export default http;