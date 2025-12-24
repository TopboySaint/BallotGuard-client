import axios from 'axios';

const instance = axios.create({
  baseURL: 'https://e-voting-portal-etx1.onrender.com',
  timeout: 10000,
  //https://e-voting-portal-etx1.onrender.com
  //baseURL: 'http://localhost:8888',
  //
});

// Add a request interceptor
instance.interceptors.request.use(
  (config) => {
    // Check for both user and admin tokens
    const userToken = localStorage.getItem('auth_token');
    const adminToken = localStorage.getItem('adminToken');
    const token = adminToken || userToken;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Don't set Content-Type for FormData, let browser handle it
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const currentPath = window.location.pathname;
      
      // Redirect based on route type
      if (currentPath.includes('/admindash')) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin';
      } else if (currentPath.includes('/home') || currentPath.includes('/results')) {
        localStorage.removeItem('auth_token');
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  }
);

export default instance;