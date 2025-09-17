import axios from 'axios';

// Configure axios defaults
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  timeout: 10000,
});

// Add request interceptor to log requests
api.interceptors.request.use(
  (config) => {
    console.log(`🔗 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to log responses and handle errors
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`, error.message);
    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // System status
  async getSystemStatus() {
    try {
      const response = await api.get('/api/system/status');
      return response.data;
    } catch (error) {
      console.error('Failed to get system status:', error);
      throw error;
    }
  },

  // Products
  async getProducts() {
    try {
      const response = await api.get('/api/products');
      return response.data;
    } catch (error) {
      console.error('Failed to get products:', error);
      throw error;
    }
  },

  // Orders
  async createOrder(orderData) {
    try {
      const response = await api.post('/api/orders', orderData);
      return response.data;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw error;
    }
  },

  // Server management
  async crashServer(serverId) {
    try {
      const response = await api.post(`/api/servers/${serverId}/crash`);
      return response.data;
    } catch (error) {
      console.error(`Failed to crash server ${serverId}:`, error);
      throw error;
    }
  },

  // Health check for multiple servers
  async checkServerHealth(serverUrls) {
    const healthChecks = serverUrls.map(async (url) => {
      try {
        const response = await axios.get(`${url}/api/system/status`, { timeout: 5000 });
        return {
          url,
          healthy: true,
          data: response.data,
          error: null
        };
      } catch (error) {
        return {
          url,
          healthy: false,
          data: null,
          error: error.message
        };
      }
    });

    return Promise.allSettled(healthChecks);
  }
};

export default api;