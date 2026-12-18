import axios from "axios";
import api from "./api";
import { handleMockRequest } from "./mockService";

function mockAdapter(config) {
  const method = (config.method || "get").toLowerCase();
  let url = config.url || "";
  const base = config.baseURL || "";
  if (base && url.startsWith(base)) url = url.slice(base.length);

  if (config.params) {
    const qs = new URLSearchParams(config.params).toString();
    if (qs) url += (url.includes("?") ? "&" : "?") + qs;
  }

  const body = config.data ? (typeof config.data === "string" ? JSON.parse(config.data) : config.data) : undefined;

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const result = handleMockRequest(method, url, body);
      if (result.status >= 400) {
        const error = new Error(result.data?.message || "Request failed");
        error.response = { status: result.status, data: result.data, headers: {} };
        error.config = config;
        reject(error);
      } else {
        resolve({ data: result.data, status: result.status, statusText: "OK", headers: {}, config });
      }
    }, 100 + Math.random() * 200);
  });
}

export function installMockInterceptor() {
  axios.defaults.adapter = mockAdapter;
  api.defaults.adapter = mockAdapter;
}
