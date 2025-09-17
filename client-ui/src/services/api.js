import axios from 'axios';

// Configure axios defaults
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  timeout: 10000,
});

// Add request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🛒 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor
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
export const clientApiService = {
  // Products
  async getProducts() {
    try {
      const response = await api.get('/api/products');
      return response.data;
    } catch (error) {
      console.error('Failed to get products:', error);
      throw new Error('Failed to load products. Please try again later.');
    }
  },

  async getProduct(id) {
    try {
      const products = await this.getProducts();
      const product = products.find(p => p.id === parseInt(id));
      
      if (!product) {
        throw new Error('Product not found');
      }
      
      return product;
    } catch (error) {
      console.error('Failed to get product:', error);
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
      
      // Handle specific error cases
      if (error.response?.status === 409) {
        throw new Error('Some products are currently locked by another transaction. Please try again.');
      } else if (error.response?.status === 400) {
        const errorMessage = error.response.data?.error || 'Invalid order data';
        throw new Error(errorMessage);
      } else {
        throw new Error('Failed to place order. Please try again later.');
      }
    }
  },

  // System status (for debugging)
  async getSystemStatus() {
    try {
      const response = await api.get('/api/system/status');
      return response.data;
    } catch (error) {
      console.error('Failed to get system status:', error);
      return null;
    }
  },
};

export default api;