import axios from 'axios';

// When running through Vite dev server with proxy, relative URL /api is used.
// If VITE_API_URL is provided, it uses that directly.
export const BASE_API_URL = import.meta.env.VITE_API_URL || '';
export const DEFAULT_INSPECTOR_ID = 'INS-409';

const api = axios.create({
  baseURL: BASE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
