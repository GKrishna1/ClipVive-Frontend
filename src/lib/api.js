import axios from "axios";

const BASE = process.env.VITE_API_BASE || "https://api.clipvive.com";

const instance = axios.create({
  baseURL: BASE,
  timeout: 30000,
});

let token = null;
export default {
  setToken(t){
    token = t;
    if (t) instance.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    else delete instance.defaults.headers.common["Authorization"];
  },
  get: (url, opts) => instance.get(url, opts),
  post: (url, data, opts) => instance.post(url, data, opts),
  put: (url, data, opts) => instance.put(url, data, opts),
  del: (url, opts) => instance.delete(url, opts),
};

