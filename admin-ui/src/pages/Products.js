import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Button,
  Chip,
  Tooltip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Refresh as RefreshIcon,
  CheckCircle as InStockIcon,
  Warning as LowStockIcon,
  Cancel as OutOfStockIcon,
} from '@mui/icons-material';

import { useProducts } from '../hooks/useApi';

const Products = () => {
  const { products, loading, error, refreshProducts } = useProducts();
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    setFilteredProducts(products);
  }, [products]);

  const getStockStatus = (totalStock) => {
    if (totalStock === 0) return 'out_of_stock';
    if (totalStock <= 5) return 'low_stock';
    return 'in_stock';
  };

  const getStockStatusChip = (totalStock) => {
    const status = getStockStatus(totalStock);
    
    switch (status) {
      case 'out_of_stock':
        return (
          <Chip
            icon={<OutOfStockIcon />}
            label="Out of Stock"
            color="error"
            size="small"
          />
        );
      case 'low_stock':
        return (
          <Chip
            icon={<LowStockIcon />}
            label="Low Stock"
            color="warning"
            size="small"
          />
        );
      default:
        return (
          <Chip
            icon={<InStockIcon />}
            label="In Stock"
            color="success"
            size="small"
          />
        );
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const columns = [
    {
      field: 'id',
      headerName: 'ID',
      width: 70,
    },
    {
      field: 'name',
      headerName: 'Product Name',
      width: 250,
      renderCell: (params) => (
        <Tooltip title={params.row.description} arrow>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {params.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {params.row.sku}
            </Typography>
          </Box>
        </Tooltip>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      width: 130,
      renderCell: (params) => (
        <Chip label={params.value} variant="outlined" size="small" />
      ),
    },
    {
      field: 'brand',
      headerName: 'Brand',
      width: 110,
    },
    {
      field: 'price',
      headerName: 'Price',
      width: 100,
      renderCell: (params) => formatCurrency(params.value),
    },
    {
      field: 'totalStock',
      headerName: 'Total Stock',
      width: 120,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="body2" fontWeight="medium">
            {params.value}
          </Typography>
          {getStockStatusChip(params.value)}
        </Box>
      ),
    },
    {
      field: 'warehouse1',
      headerName: 'Warehouse 1',
      width: 120,
      valueGetter: (params) => params.row.stock?.warehouse1 || 0,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value} units
        </Typography>
      ),
    },
    {
      field: 'warehouse2',
      headerName: 'Warehouse 2',
      width: 120,
      valueGetter: (params) => params.row.stock?.warehouse2 || 0,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value} units
        </Typography>
      ),
    },
    {
      field: 'warehouse3',
      headerName: 'Warehouse 3',
      width: 120,
      valueGetter: (params) => params.row.stock?.warehouse3 || 0,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value} units
        </Typography>
      ),
    },
  ];

  if (loading && products.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height={400}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && products.length === 0) {
    return (
      <Alert 
        severity="error" 
        action={
          <Button color="inherit" size="small" onClick={refreshProducts}>
            <RefreshIcon />
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          📦 Product Inventory
        </Typography>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={refreshProducts}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error} - Showing cached data
        </Alert>
      )}

      <Paper>
        <DataGrid
          rows={filteredProducts}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
            sorting: {
              sortModel: [{ field: 'totalStock', sort: 'asc' }],
            },
          }}
          pageSizeOptions={[5, 10, 25]}
          checkboxSelection
          disableRowSelectionOnClick
          autoHeight
          sx={{
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #334155',
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#1e293b',
              borderBottom: '2px solid #334155',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: 'rgba(33, 150, 243, 0.08)',
            },
            '& .MuiDataGrid-row.Mui-selected': {
              backgroundColor: 'rgba(33, 150, 243, 0.12)',
            },
            '& .MuiDataGrid-row.Mui-selected:hover': {
              backgroundColor: 'rgba(33, 150, 243, 0.16)',
            },
          }}
        />
      </Paper>

      <Box mt={3}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            📊 Inventory Summary
          </Typography>
          <Box display="flex" gap={4} flexWrap="wrap">
            <Box>
              <Typography variant="h4" color="primary">
                {filteredProducts.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Products
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" color="success.main">
                {filteredProducts.filter(p => getStockStatus(p.totalStock) === 'in_stock').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                In Stock
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" color="warning.main">
                {filteredProducts.filter(p => getStockStatus(p.totalStock) === 'low_stock').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Low Stock
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" color="error.main">
                {filteredProducts.filter(p => getStockStatus(p.totalStock) === 'out_of_stock').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Out of Stock
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" color="text.primary">
                {formatCurrency(
                  filteredProducts.reduce((total, product) => total + (product.price * product.totalStock), 0)
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Inventory Value
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default Products;