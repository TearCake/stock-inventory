import { useState, useEffect } from 'react';
import webSocketService from '../services/websocket';

export const useWebSocket = () => {
  const [connectionStatus, setConnectionStatus] = useState({
    connected: false,
    error: null,
    reconnectAttempts: 0,
  });
  const [logs, setLogs] = useState([]);
  const [systemUpdate, setSystemUpdate] = useState(null);

  useEffect(() => {
    // Connect to WebSocket
    webSocketService.connect();

    // Set up event listeners
    const unsubscribeConnection = webSocketService.on('connection_status', (status) => {
      setConnectionStatus(prev => ({ ...prev, connected: status.connected }));
    });

    const unsubscribeError = webSocketService.on('connection_error', (error) => {
      setConnectionStatus(prev => ({ 
        ...prev, 
        error: error.error, 
        reconnectAttempts: error.attempts 
      }));
    });

    const unsubscribeLog = webSocketService.on('log_message', (message) => {
      setLogs(prev => {
        const newLogs = [...prev, {
          id: Date.now() + Math.random(),
          message,
          timestamp: new Date()
        }];
        // Keep only last 100 logs
        return newLogs.slice(-100);
      });
    });

    const unsubscribeSystemUpdate = webSocketService.on('system_update', (update) => {
      setSystemUpdate(update);
    });

    const unsubscribeReconnected = webSocketService.on('reconnected', () => {
      setConnectionStatus(prev => ({ 
        ...prev, 
        connected: true, 
        error: null, 
        reconnectAttempts: 0 
      }));
    });

    // Cleanup on unmount
    return () => {
      unsubscribeConnection();
      unsubscribeError();
      unsubscribeLog();
      unsubscribeSystemUpdate();
      unsubscribeReconnected();
      webSocketService.disconnect();
    };
  }, []);

  const clearLogs = () => {
    setLogs([]);
  };

  const sendMessage = (event, data) => {
    webSocketService.send(event, data);
  };

  return {
    connectionStatus,
    logs,
    systemUpdate,
    clearLogs,
    sendMessage,
  };
};