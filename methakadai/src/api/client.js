import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000'
    : 'https://methakadai.onrender.com');

export const TOKEN_KEY = 'methaToken';
export const USER_KEY = 'methaUser';

const client = axios.create({
  baseURL: `${API_BASE_URL.replace(/\/$/, '')}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || error?.message || fallback;

export const getStoredSession = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;
  try {
    const parsed = JSON.parse(rawUser);
    if (typeof parsed === 'string') {
      return { token, user: { username: parsed, role: parsed === 'admin' ? 'admin' : 'user' } };
    }
    return { token, user: parsed };
  } catch {
    return null;
  }
};

export const saveSession = (token, user) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// --- Auth ---
export const getAuthConfig = async () => {
  const { data } = await client.get('/auth/config');
  return data;
};

export const getMe = async () => {
  const { data } = await client.get('/auth/me');
  return data.user;
};

export const sendSignupOtp = async (email) => {
  const { data } = await client.post('/send-otp', { email });
  return data;
};

export const sendForgotOtp = async (email) => {
  const { data } = await client.post('/forget-otp', { email });
  return data;
};

export const login = async (email, password) => {
  const { data } = await client.post('/login', { email, password });
  saveSession(data.token, data.user);
  return data;
};

export const signup = async (username, email, password, otp = '') => {
  const { data } = await client.post('/signup', { username, email, password, otp });
  saveSession(data.token, data.user);
  return data;
};

export const resetPassword = async (email, password, otp) => {
  const { data } = await client.post('/reset-password', { email, password, otp });
  return data;
};

// --- Products ---
export const getProducts = async (params = {}) => {
  const { data } = await client.get('/products', { params });
  return data;
};

export const getProduct = async (id) => {
  const { data } = await client.get(`/products/${id}`);
  return data;
};

export const addProduct = async (productData) => {
  const { data } = await client.post('/products', productData);
  return data.product;
};

export const updateProduct = async (id, productData) => {
  const { data } = await client.put(`/products/${id}`, productData);
  return data.product;
};

export const deleteProduct = async (id) => {
  const { data } = await client.delete(`/products/${id}`);
  return data;
};

export const deleteCategory = async (categoryName) => {
  const { data } = await client.put('/categories/delete', { categoryName });
  return data;
};

// --- Orders ---
export const getOrders = async () => {
  const { data } = await client.get('/orders');
  return data;
};

export const getUserOrders = async () => {
  const { data } = await client.get('/myorders');
  return data;
};

export const addOrder = async (orderData) => {
  const { data } = await client.post('/orders', orderData);
  return data.order;
};

export const updateOrderStatus = async (id, status) => {
  const { data } = await client.put(`/orders/${id}/status`, { status });
  return data.order;
};

export const cancelOrder = async (id) => {
  const { data } = await client.put(`/orders/${id}/cancel`);
  return data.order;
};

// --- Users ---
export const getUser = async (username) => {
  const { data } = await client.get(`/users/${encodeURIComponent(username)}`);
  return data;
};

export const updateUser = async (username, profileData) => {
  const { data } = await client.put(`/users/${encodeURIComponent(username)}`, profileData);
  if (data.token) {
    const { token, ...user } = data;
    saveSession(token, user);
    return user;
  }
  return data;
};

export { API_BASE_URL, getErrorMessage };
export default client;
