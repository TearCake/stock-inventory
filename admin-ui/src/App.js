import React from 'react';
import { Routes, Route } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Inventory as InventoryIcon,
  ShoppingCart as OrdersIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

// Page imports
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';

const drawerWidth = 240;

const navigation = [
  { name: 'Dashboard', path: '/', icon: DashboardIcon },
  { name: 'Products', path: '/products', icon: InventoryIcon },
  { name: 'Orders', path: '/orders', icon: OrdersIcon },
];

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex' }}>
      {/* App Bar */}
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: (theme) => theme.zIndex.drawer + 1,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <Toolbar>
          <Typography variant="h6" noWrap component="div">
            📡 Stock Inventory - Mission Control
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: '#1e293b',
            borderRight: '1px solid #334155',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <ListItem key={item.name} disablePadding>
                  <ListItemButton
                    selected={isActive}
                    onClick={() => navigate(item.path)}
                    sx={{
                      '&.Mui-selected': {
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        borderRight: '3px solid #2196f3',
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(33, 150, 243, 0.05)',
                      },
                    }}
                  >
                    <ListItemIcon>
                      <Icon sx={{ color: isActive ? '#2196f3' : 'inherit' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.name}
                      sx={{
                        '& .MuiTypography-root': {
                          color: isActive ? '#2196f3' : 'inherit',
                          fontWeight: isActive ? 600 : 400,
                        }
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Container maxWidth="xl">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </Container>
      </Box>
    </Box>
  );
}

export default App;