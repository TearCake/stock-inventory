import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';

export const useSystemStatus = () => {
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSystemStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const status = await apiService.getSystemStatus();
      setSystemStatus(status);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch system status:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystemStatus();
    
    // Refresh every 30 seconds as fallback
    const interval = setInterval(fetchSystemStatus, 30000);
    
    return () => clearInterval(interval);
  }, [fetchSystemStatus]);

  const crashServer = useCallback(async (serverId) => {
    try {
      await apiService.crashServer(serverId);
      // Refresh status after crash
      setTimeout(fetchSystemStatus, 1000);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [fetchSystemStatus]);

  return {
    systemStatus,
    loading,
    error,
    refreshStatus: fetchSystemStatus,
    crashServer,
  };
};

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const productsData = await apiService.getProducts();
      setProducts(productsData);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    refreshProducts: fetchProducts,
  };
};

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createOrder = useCallback(async (orderData) => {
    try {
      setLoading(true);
      setError(null);
      const newOrder = await apiService.createOrder(orderData);
      setOrders(prev => [newOrder, ...prev]);
      return newOrder;
    } catch (err) {
      setError(err.message);
      console.error('Failed to create order:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    orders,
    loading,
    error,
    createOrder,
  };
};