/**
 * Distributed Stock Inventory Management System - Backend Server
 * 
 * This server can run in distributed mode with leader election, replication,
 * and fault tolerance capabilities.
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import shared mock data
const { mockProducts, systemConfig, dataHelpers } = require('../shared/mockData');

class DistributedStockServer {
  constructor() {
    // Server configuration from environment variables
    this.port = process.env.PORT || 3001;
    this.serverId = parseInt(process.env.SERVER_ID) || 1;
    this.isLeader = process.env.IS_LEADER_INITIALLY === 'true';
    this.peers = process.env.PEERS ? process.env.PEERS.split(',').filter(p => p.trim()) : [];
    
    // Server state
    this.isOnline = true;
    this.isCrashed = false;
    this.lastHeartbeat = Date.now();
    this.peerStatus = new Map();
    this.currentLeader = this.isLeader ? this.serverId : null;
    
    // Data state (deep copy of mock data)
    this.products = JSON.parse(JSON.stringify(mockProducts));
    this.orders = [];
    this.productLocks = new Map(); // For concurrency control
    
    // Initialize peer status
    this.peers.forEach(peerUrl => {
      const peerId = this.extractServerIdFromUrl(peerUrl);
      this.peerStatus.set(peerId, { 
        url: peerUrl, 
        isOnline: false, 
        lastSeen: 0,
        isLeader: false 
      });
    });
    
    this.setupServer();
    this.startHeartbeat();
    this.startHealthCheck();
  }

  setupServer() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIo(this.server, {
      cors: {
        origin: ["http://localhost:3000", "http://localhost:3004"],
        methods: ["GET", "POST"]
      }
    });

    // Middleware
    this.app.use(cors());
    this.app.use(express.json());
    
    // Add server info to all responses
    this.app.use((req, res, next) => {
      res.set('X-Server-ID', this.serverId.toString());
      res.set('X-Is-Leader', this.isLeader.toString());
      next();
    });

    this.setupRoutes();
    this.setupWebSocket();
  }

  setupRoutes() {
    // System status endpoint
    this.app.get('/api/system/status', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      const systemStatus = {
        serverId: this.serverId,
        isLeader: this.isLeader,
        isOnline: this.isOnline,
        currentLeader: this.currentLeader,
        peers: Array.from(this.peerStatus.entries()).map(([id, status]) => ({
          serverId: parseInt(id),
          ...status
        })),
        timestamp: Date.now()
      };

      this.emitLog(`System status requested by ${req.ip}`);
      res.json(systemStatus);
    });

    // Products endpoint
    this.app.get('/api/products', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      this.emitLog(`Products list requested`);
      res.json(this.products);
    });

    // Orders endpoint - with concurrency control
    this.app.post('/api/orders', async (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      if (!this.isLeader) {
        return res.status(400).json({ 
          error: 'Orders must be processed by the leader',
          currentLeader: this.currentLeader 
        });
      }

      try {
        const { items, customerId } = req.body;
        
        if (!items || !Array.isArray(items) || items.length === 0) {
          return res.status(400).json({ error: 'Invalid order items' });
        }

        // Check for product locks (concurrency control)
        const lockedProducts = items.filter(item => this.productLocks.has(item.productId));
        if (lockedProducts.length > 0) {
          return res.status(409).json({ 
            error: 'Product is currently locked by another transaction',
            lockedProducts: lockedProducts.map(p => p.productId)
          });
        }

        // Lock products
        items.forEach(item => {
          this.productLocks.set(item.productId, {
            orderId: uuidv4(),
            timestamp: Date.now()
          });
        });

        this.emitLog(`Locked products: ${items.map(i => i.productId).join(', ')}`);

        try {
          // Validate stock availability
          for (const item of items) {
            const product = this.products.find(p => p.id === item.productId);
            if (!product) {
              throw new Error(`Product ${item.productId} not found`);
            }
            if (product.totalStock < item.quantity) {
              throw new Error(`Insufficient stock for product ${item.productId}`);
            }
          }

          // Process the order
          const order = dataHelpers.generateMockOrder(items, customerId);
          
          // Update stock
          items.forEach(item => {
            const product = this.products.find(p => p.id === item.productId);
            const remainingQuantity = item.quantity;
            
            // Distribute stock reduction across warehouses
            for (const warehouse of Object.keys(product.stock)) {
              if (remainingQuantity <= 0) break;
              
              const available = product.stock[warehouse];
              const toReduce = Math.min(available, remainingQuantity);
              product.stock[warehouse] -= toReduce;
            }
            
            product.totalStock = dataHelpers.calculateTotalStock(product);
          });

          this.orders.push(order);
          this.emitLog(`Order ${order.id} processed successfully`);

          // Replicate to followers
          await this.replicateToFollowers({
            type: 'ORDER_PROCESSED',
            order,
            productUpdates: items.map(item => ({
              productId: item.productId,
              newStock: this.products.find(p => p.id === item.productId).stock,
              newTotalStock: this.products.find(p => p.id === item.productId).totalStock
            }))
          });

          // Unlock products
          items.forEach(item => this.productLocks.delete(item.productId));
          
          this.emitSystemUpdate();
          res.status(201).json(order);

        } catch (error) {
          // Unlock products on error
          items.forEach(item => this.productLocks.delete(item.productId));
          this.emitLog(`Order processing failed: ${error.message}`);
          throw error;
        }

      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

    // Crash simulation endpoint
    this.app.post('/api/servers/:id/crash', (req, res) => {
      const targetId = parseInt(req.params.id);
      
      if (targetId === this.serverId) {
        this.emitLog(`Server ${this.serverId} is simulating a crash!`);
        this.simulateCrash();
        res.json({ message: `Server ${this.serverId} crashed` });
      } else {
        res.status(400).json({ error: 'Invalid server ID' });
      }
    });

    // Internal replication endpoint
    this.app.post('/internal/replicate', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      try {
        const { type, order, productUpdates } = req.body;
        
        if (type === 'ORDER_PROCESSED') {
          this.orders.push(order);
          
          productUpdates.forEach(update => {
            const product = this.products.find(p => p.id === update.productId);
            if (product) {
              product.stock = update.newStock;
              product.totalStock = update.newTotalStock;
            }
          });
          
          this.emitLog(`Replicated order ${order.id} from leader`);
          this.emitSystemUpdate();
        }

        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Internal heartbeat endpoint
    this.app.post('/internal/heartbeat', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      const { serverId, isLeader, timestamp } = req.body;
      
      if (this.peerStatus.has(serverId)) {
        this.peerStatus.set(serverId, {
          ...this.peerStatus.get(serverId),
          isOnline: true,
          lastSeen: timestamp,
          isLeader: isLeader
        });
        
        if (isLeader && !this.isLeader) {
          this.currentLeader = serverId;
        }
      }

      res.json({ 
        serverId: this.serverId,
        isLeader: this.isLeader,
        timestamp: Date.now() 
      });
    });
  }

  setupWebSocket() {
    this.io.on('connection', (socket) => {
      this.emitLog(`Admin client connected: ${socket.id}`);
      
      // Send initial system status
      socket.emit('system_update', this.getSystemStatus());
      
      socket.on('disconnect', () => {
        this.emitLog(`Admin client disconnected: ${socket.id}`);
      });
    });
  }

  // Distributed Systems Logic
  async replicateToFollowers(data) {
    const onlinePeers = Array.from(this.peerStatus.entries())
      .filter(([id, status]) => status.isOnline && !status.isLeader);

    const replicationPromises = onlinePeers.map(async ([id, status]) => {
      try {
        await axios.post(`${status.url}/internal/replicate`, data, {
          timeout: 2000
        });
        this.emitLog(`Successfully replicated to server ${id}`);
      } catch (error) {
        this.emitLog(`Failed to replicate to server ${id}: ${error.message}`);
        this.peerStatus.set(id, { ...status, isOnline: false });
      }
    });

    await Promise.allSettled(replicationPromises);
  }

  startHeartbeat() {
    setInterval(async () => {
      if (this.isCrashed) return;

      const heartbeatData = {
        serverId: this.serverId,
        isLeader: this.isLeader,
        timestamp: Date.now()
      };

      // Send heartbeats to all peers
      for (const [peerId, peerInfo] of this.peerStatus.entries()) {
        try {
          const response = await axios.post(
            `${peerInfo.url}/internal/heartbeat`, 
            heartbeatData,
            { timeout: 2000 }
          );

          this.peerStatus.set(peerId, {
            ...peerInfo,
            isOnline: true,
            lastSeen: Date.now()
          });

        } catch (error) {
          this.peerStatus.set(peerId, {
            ...peerInfo,
            isOnline: false
          });
        }
      }
    }, 2000); // Heartbeat every 2 seconds
  }

  startHealthCheck() {
    setInterval(() => {
      if (this.isCrashed) return;

      const now = Date.now();
      const timeout = 5000; // 5 second timeout

      // Check for leader failure
      if (!this.isLeader && this.currentLeader) {
        const leaderStatus = this.peerStatus.get(this.currentLeader);
        if (leaderStatus && (now - leaderStatus.lastSeen) > timeout) {
          this.emitLog(`Leader ${this.currentLeader} appears to be down. Starting election...`);
          this.startElection();
        }
      }

      // Update peer statuses based on heartbeat timeouts
      for (const [peerId, peerInfo] of this.peerStatus.entries()) {
        if (peerInfo.isOnline && (now - peerInfo.lastSeen) > timeout) {
          this.peerStatus.set(peerId, { ...peerInfo, isOnline: false });
          this.emitLog(`Peer ${peerId} is now considered offline`);
        }
      }

      this.emitSystemUpdate();
    }, 1000); // Check every second
  }

  startElection() {
    this.emitLog(`Starting Bully Algorithm election from server ${this.serverId}`);
    
    const higherIdPeers = Array.from(this.peerStatus.entries())
      .filter(([id, status]) => parseInt(id) > this.serverId && status.isOnline);

    if (higherIdPeers.length === 0) {
      // No higher ID servers, become leader
      this.becomeLeader();
    } else {
      // Send election message to higher ID servers
      // (Simplified - in real implementation, would wait for responses)
      this.emitLog(`Found ${higherIdPeers.length} higher ID servers, waiting for their response...`);
      
      setTimeout(() => {
        // If no response in reasonable time, become leader
        this.becomeLeader();
      }, 3000);
    }
  }

  becomeLeader() {
    if (this.isCrashed) return;
    
    this.isLeader = true;
    this.currentLeader = this.serverId;
    this.emitLog(`Server ${this.serverId} has become the new leader!`);
    
    // Notify all peers
    this.notifyPeersOfNewLeader();
    this.emitSystemUpdate();
  }

  async notifyPeersOfNewLeader() {
    const onlinePeers = Array.from(this.peerStatus.entries())
      .filter(([id, status]) => status.isOnline);

    for (const [peerId, peerInfo] of onlinePeers) {
      try {
        await axios.post(`${peerInfo.url}/internal/heartbeat`, {
          serverId: this.serverId,
          isLeader: true,
          timestamp: Date.now()
        }, { timeout: 2000 });
      } catch (error) {
        this.emitLog(`Failed to notify peer ${peerId} of leadership`);
      }
    }
  }

  simulateCrash() {
    this.isCrashed = true;
    this.isOnline = false;
    this.isLeader = false;
    
    this.emitSystemUpdate();
    
    // Simulate recovery after 10 seconds
    setTimeout(() => {
      this.recover();
    }, 10000);
  }

  recover() {
    this.isCrashed = false;
    this.isOnline = true;
    this.emitLog(`Server ${this.serverId} has recovered from crash`);
    this.emitSystemUpdate();
  }

  // Utility methods
  extractServerIdFromUrl(url) {
    const match = url.match(/:(\d+)/);
    return match ? parseInt(match[1]) - 3000 : null; // Extract port and convert to server ID
  }

  emitLog(message) {
    const logMessage = `[Server ${this.serverId}] ${new Date().toISOString()}: ${message}`;
    console.log(logMessage);
    this.io.emit('log_message', logMessage);
  }

  emitSystemUpdate() {
    this.io.emit('system_update', this.getSystemStatus());
  }

  getSystemStatus() {
    return {
      serverId: this.serverId,
      isLeader: this.isLeader,
      isOnline: this.isOnline && !this.isCrashed,
      currentLeader: this.currentLeader,
      peers: Array.from(this.peerStatus.entries()).map(([id, status]) => ({
        serverId: parseInt(id),
        ...status
      })),
      timestamp: Date.now(),
      totalOrders: this.orders.length,
      totalProducts: this.products.length
    };
  }

  start() {
    this.server.listen(this.port, () => {
      console.log(`🚀 Stock Inventory Server ${this.serverId} running on port ${this.port}`);
      console.log(`📊 Role: ${this.isLeader ? 'LEADER' : 'FOLLOWER'}`);
      console.log(`🔗 Peers: ${this.peers.join(', ') || 'None'}`);
      
      this.emitLog(`Server ${this.serverId} started successfully`);
      this.emitSystemUpdate();
    });
  }
}

// Start the server
const server = new DistributedStockServer();
server.start();

module.exports = DistributedStockServer;