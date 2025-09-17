import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ShoppingCart as OrderIcon,
} from '@mui/icons-material';

import { useOrders, useProducts } from '../hooks/useApi';

const Orders = () => {
  const { orders, loading: orderLoading, error: orderError, createOrder } = useOrders();
  const { products } = useProducts();
  const [openDialog, setOpenDialog] = useState(false);
  const [orderItems, setOrderItems] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setOrderItems([{ productId: '', quantity: 1 }]);
    setCustomerId('');
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setOrderItems([]);
    setCustomerId('');
  };

  const handleAddItem = () => {
    setOrderItems([...orderItems, { productId: '', quantity: 1 }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  const handleSubmitOrder = async () => {
    try {
      setSubmitting(true);
      
      const validItems = orderItems.filter(item => item.productId && item.quantity > 0);
      
      if (validItems.length === 0) {
        alert('Please add at least one valid item to the order');
        return;
      }

      const orderData = {
        items: validItems,
        customerId: customerId || 'admin_test_customer',
      };

      await createOrder(orderData);
      handleCloseDialog();
      alert('Order created successfully!');
      
    } catch (error) {
      alert(`Failed to create order: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return 'success';
      case 'shipped':
        return 'info';
      case 'processing':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          🛒 Order Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
        >
          Create Test Order
        </Button>
      </Box>

      {orderError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {orderError}
        </Alert>
      )}

      <Paper>
        {orderLoading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Order ID</TableCell>
                  <TableCell>Customer ID</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell>Total Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                        No orders found. Create a test order to see it here.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {order.id}
                        </Typography>
                      </TableCell>
                      <TableCell>{order.customerId}</TableCell>
                      <TableCell>
                        <Box>
                          {order.items.map((item, index) => {
                            const product = products.find(p => p.id === item.productId);
                            return (
                              <Typography key={index} variant="body2">
                                {product?.name || `Product ${item.productId}`} (x{item.quantity})
                              </Typography>
                            );
                          })}
                        </Box>
                      </TableCell>
                      <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          color={getStatusColor(order.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(order.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Create Order Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <OrderIcon />
            Create Test Order
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box mb={3}>
            <TextField
              label="Customer ID"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              fullWidth
              margin="normal"
              placeholder="Optional - will use default if empty"
            />
          </Box>

          <Typography variant="h6" gutterBottom>
            Order Items
          </Typography>
          
          {orderItems.map((item, index) => (
            <Paper key={index} sx={{ p: 2, mb: 2 }}>
              <Box display="flex" gap={2} alignItems="center">
                <Autocomplete
                  options={products}
                  getOptionLabel={(product) => `${product.name} (Stock: ${product.totalStock})`}
                  value={products.find(p => p.id === item.productId) || null}
                  onChange={(event, newValue) => {
                    handleItemChange(index, 'productId', newValue?.id || '');
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Product" required />
                  )}
                  sx={{ flex: 1 }}
                />
                
                <TextField
                  label="Quantity"
                  type="number"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                  inputProps={{ min: 1 }}
                  sx={{ width: 120 }}
                />
                
                <IconButton
                  onClick={() => handleRemoveItem(index)}
                  color="error"
                  disabled={orderItems.length === 1}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
              
              {item.productId && (
                <Box mt={1}>
                  {(() => {
                    const product = products.find(p => p.id === item.productId);
                    if (product) {
                      const subtotal = product.price * item.quantity;
                      const hasStock = product.totalStock >= item.quantity;
                      
                      return (
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" color="text.secondary">
                            {formatCurrency(product.price)} × {item.quantity} = {formatCurrency(subtotal)}
                          </Typography>
                          {!hasStock && (
                            <Chip 
                              label={`Insufficient stock (${product.totalStock} available)`} 
                              color="error" 
                              size="small" 
                            />
                          )}
                        </Box>
                      );
                    }
                    return null;
                  })()}
                </Box>
              )}
            </Paper>
          ))}

          <Button
            startIcon={<AddIcon />}
            onClick={handleAddItem}
            sx={{ mb: 2 }}
          >
            Add Item
          </Button>

          <Paper sx={{ p: 2, backgroundColor: 'background.default' }}>
            <Typography variant="h6">
              Total: {formatCurrency(calculateTotal())}
            </Typography>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmitOrder}
            variant="contained"
            disabled={submitting || orderItems.length === 0}
          >
            {submitting ? <CircularProgress size={20} /> : 'Create Order'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Orders;