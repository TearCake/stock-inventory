import React, { useEffect, useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Button,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  PlayArrow as CrashIcon,
  Computer as ServerIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import { useWebSocket } from '../hooks/useWebSocket';
import { useSystemStatus } from '../hooks/useApi';
import DistributedSystemsDashboard from '../components/DistributedSystemsDashboard';

const Dashboard = () => {
  const { connectionStatus, logs, systemUpdate, clearLogs } = useWebSocket();
  const { systemStatus, loading, error, refreshStatus, crashServer } = useSystemStatus();
  const [metricsData, setMetricsData] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

  // Update system status from WebSocket
  useEffect(() => {
    if (systemUpdate) {
      // systemStatus will be updated via WebSocket real-time updates
    }
  }, [systemUpdate]);

  // Generate mock metrics data for charts
  useEffect(() => {
    const generateMetrics = () => {
      const now = Date.now();
      const data = [];
      for (let i = 9; i >= 0; i--) {
        data.push({
          time: new Date(now - i * 60000).toLocaleTimeString(),
          orders: Math.floor(Math.random() * 10) + 5,
          requests: Math.floor(Math.random() * 50) + 20,
          errors: Math.floor(Math.random() * 3),
        });
      }
      setMetricsData(data);
    };

    generateMetrics();
    const interval = setInterval(generateMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCrashServer = async (serverId) => {
    if (window.confirm(`Are you sure you want to crash Server ${serverId}?`)) {
      try {
        await crashServer(serverId);
      } catch (error) {
        console.error('Failed to crash server:', error);
      }
    }
  };

  const getStatusColor = (isOnline, isLeader) => {
    if (!isOnline) return 'error';
    if (isLeader) return 'success';
    return 'primary';
  };

  const getStatusText = (isOnline, isLeader) => {
    if (!isOnline) return 'OFFLINE';
    if (isLeader) return 'LEADER';
    return 'FOLLOWER';
  };

  const renderSystemStatus = () => {
    const currentSystemStatus = systemUpdate || systemStatus;
    
    if (loading && !currentSystemStatus) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" height={200}>
          <CircularProgress />
        </Box>
      );
    }

    if (error && !currentSystemStatus) {
      return (
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={refreshStatus}>
            <RefreshIcon />
          </Button>
        }>
          {error}
        </Alert>
      );
    }

    if (!currentSystemStatus) {
      return <Typography>No system status available</Typography>;
    }

    const allServers = [
      {
        serverId: currentSystemStatus.serverId,
        isOnline: currentSystemStatus.isOnline,
        isLeader: currentSystemStatus.isLeader,
        url: `http://localhost:${3000 + currentSystemStatus.serverId}`,
      },
      ...currentSystemStatus.peers || []
    ];

    return (
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">System Status</Typography>
          <Button 
            startIcon={<RefreshIcon />}
            onClick={refreshStatus}
            size="small"
          >
            Refresh
          </Button>
        </Box>
        
        <Grid container spacing={2}>
          {allServers.map((server) => (
            <Grid item xs={12} sm={6} md={4} key={server.serverId}>
              <Card 
                variant="outlined"
                sx={{ 
                  border: server.isLeader ? '2px solid #4caf50' : '1px solid #334155',
                  backgroundColor: server.isOnline ? 'background.paper' : 'rgba(244, 67, 54, 0.1)'
                }}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box display="flex" alignItems="center" gap={1}>
                      <ServerIcon />
                      <Typography variant="h6">
                        Server {server.serverId}
                      </Typography>
                    </Box>
                    <Chip
                      label={getStatusText(server.isOnline, server.isLeader)}
                      color={getStatusColor(server.isOnline, server.isLeader)}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {server.url || `Port: ${3000 + server.serverId}`}
                  </Typography>
                  
                  {server.isOnline && (
                    <Box mt={2}>
                      <Tooltip title="Simulate server crash">
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          startIcon={<CrashIcon />}
                          onClick={() => handleCrashServer(server.serverId)}
                          fullWidth
                        >
                          Simulate Crash
                        </Button>
                      </Tooltip>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        
        {currentSystemStatus.currentLeader && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Current Leader: Server {currentSystemStatus.currentLeader}
          </Alert>
        )}
      </Box>
    );
  };

  const renderLiveLogs = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">Live System Logs</Typography>
        <Box display="flex" gap={1}>
          <Chip 
            label={connectionStatus.connected ? 'Connected' : 'Disconnected'}
            color={connectionStatus.connected ? 'success' : 'error'}
            size="small"
          />
          <IconButton onClick={clearLogs} size="small">
            <ClearIcon />
          </IconButton>
        </Box>
      </Box>
      
      <Paper 
        sx={{ 
          height: 300, 
          overflow: 'auto', 
          backgroundColor: '#000',
          p: 1,
          fontFamily: 'monospace',
        }}
      >
        <List dense>
          {logs.slice(-50).map((log) => (
            <ListItem key={log.id} sx={{ py: 0 }}>
              <ListItemText
                primary={log.message}
                primaryTypographyProps={{
                  fontSize: '0.75rem',
                  color: '#00ff00',
                  fontFamily: 'monospace',
                }}
              />
            </ListItem>
          ))}
          {logs.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
              {connectionStatus.connected ? 'Waiting for log messages...' : 'Not connected to server'}
            </Typography>
          )}
        </List>
      </Paper>
    </Box>
  );

  const renderMetrics = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        System Metrics
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Orders & Requests Over Time
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={metricsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <RechartsTooltip />
                <Line type="monotone" dataKey="orders" stroke="#2196f3" strokeWidth={2} />
                <Line type="monotone" dataKey="requests" stroke="#4caf50" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Error Rate
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={metricsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="errors" fill="#f44336" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        📡 Mission Control Dashboard
      </Typography>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="📊 Classic Dashboard" />
          <Tab label="🎯 Distributed Systems" />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          {/* System Status Widget */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              {renderSystemStatus()}
            </Paper>
          </Grid>
          
          {/* Live Logs Widget */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              {renderLiveLogs()}
            </Paper>
          </Grid>
          
          {/* Metrics Widget */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              {renderMetrics()}
            </Paper>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <DistributedSystemsDashboard />
      )}
    </Box>
  );
};

export default Dashboard;