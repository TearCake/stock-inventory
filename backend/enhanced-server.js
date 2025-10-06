/**
 * Enhanced Distributed Stock Inventory Management System
 * Comprehensive implementation of distributed systems concepts
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import distributed systems components
const VectorClock = require('./distributed-systems/VectorClock');
const DistributedLockManager = require('./distributed-systems/DistributedLockManager');
const EventStore = require('./distributed-systems/EventStore');
const { CircuitBreakerManager } = require('./distributed-systems/CircuitBreaker');

// Import shared mock data
const { mockProducts, systemConfig, dataHelpers } = require('../shared/mockData');

class EnhancedDistributedStockServer {
  constructor() {
    // Server configuration
    this.port = process.env.PORT || 3001;
    this.serverId = parseInt(process.env.SERVER_ID) || 1;
    this.isLeader = process.env.IS_LEADER_INITIALLY === 'true';
    this.peers = process.env.PEERS ? process.env.PEERS.split(',').filter(p => p.trim()) : [];
    this.nodeCount = this.peers.length + 1;
    
    // Distributed Systems Components
    this.vectorClock = new VectorClock(this.serverId, this.nodeCount);
    this.eventStore = new EventStore();
    this.circuitBreakers = new CircuitBreakerManager();
    this.lockManager = null; // Will be initialized after communication setup
    
    // Server state
    this.isOnline = true;
    this.isCrashed = false;
    this.lastHeartbeat = Date.now();
    this.peerStatus = new Map();
    this.currentLeader = this.isLeader ? this.serverId : null;
    this.electionInProgress = false;
    
    // Data state with versioning
    this.products = JSON.parse(JSON.stringify(mockProducts));
    this.orders = [];
    this.dataVersion = 0;
    
    // Performance metrics
    this.metrics = {
      requestCount: 0,
      averageResponseTime: 0,
      successfulOperations: 0,
      failedOperations: 0,
      leaderElections: 0,
      systemUptime: Date.now(),
      throughput: { ops: 0, startTime: Date.now() }
    };

    // CAP Theorem demonstration
    this.networkPartitions = new Set();
    this.consistencyLevel = 'strong'; // strong, eventual, weak
    
    this.initializePeerStatus();
    this.setupServer();
    this.setupEventHandlers();
    this.startDistributedServices();
  }

  initializePeerStatus() {
    this.peers.forEach(peerUrl => {
      const peerId = this.extractServerIdFromUrl(peerUrl);
      this.peerStatus.set(peerId, { 
        url: peerUrl, 
        isOnline: false, 
        lastSeen: 0,
        isLeader: false,
        vectorClock: new Array(this.nodeCount).fill(0),
        latency: 0
      });
    });
  }

  setupEventHandlers() {
    // Event sourcing subscriptions
    this.eventStore.subscribe('*', (event) => {
      this.emitLog(`Event recorded: ${event.type} - ${JSON.stringify(event.data)}`);
    });

    this.eventStore.subscribe('ORDER_CREATED', (event) => {
      this.metrics.successfulOperations++;
      this.updateThroughput();
    });

    this.eventStore.subscribe('SERVER_ELECTED_LEADER', (event) => {
      this.metrics.leaderElections++;
    });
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
    this.app.use(this.metricsMiddleware.bind(this));
    
    // Add distributed system headers
    this.app.use((req, res, next) => {
      res.set('X-Server-ID', this.serverId.toString());
      res.set('X-Is-Leader', this.isLeader.toString());
      res.set('X-Vector-Clock', JSON.stringify(this.vectorClock.getCopy()));
      res.set('X-Data-Version', this.dataVersion.toString());
      next();
    });

    this.setupEnhancedRoutes();
    this.setupWebSocket();
  }

  metricsMiddleware(req, res, next) {
    const startTime = Date.now();
    this.metrics.requestCount++;

    res.on('finish', () => {
      const responseTime = Date.now() - startTime;
      this.metrics.averageResponseTime = 
        (this.metrics.averageResponseTime + responseTime) / 2;
    });

    next();
  }

  setupEnhancedRoutes() {
    // Enhanced system status with distributed systems info
    this.app.get('/api/system/status', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      const systemStatus = {
        serverId: this.serverId,
        isLeader: this.isLeader,
        isOnline: this.isOnline,
        currentLeader: this.currentLeader,
        vectorClock: this.vectorClock.getCopy(),
        dataVersion: this.dataVersion,
        consistencyLevel: this.consistencyLevel,
        networkPartitions: Array.from(this.networkPartitions),
        electionInProgress: this.electionInProgress,
        peers: Array.from(this.peerStatus.entries()).map(([id, status]) => ({
          serverId: parseInt(id),
          ...status,
          vectorClock: status.vectorClock
        })),
        metrics: this.getMetrics(),
        circuitBreakers: this.circuitBreakers.getHealthMetrics(),
        eventStore: this.eventStore.getEventStats(),
        timestamp: Date.now()
      };

      this.vectorClock.tick();
      res.json(systemStatus);
    });

    // Enhanced products endpoint with eventual consistency
    this.app.get('/api/products', async (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      try {
        // Use circuit breaker for data consistency check
        const products = await this.circuitBreakers.execute(
          'product-consistency',
          async () => {
            if (this.consistencyLevel === 'strong' && !this.isLeader) {
              // Forward to leader for strong consistency
              const leader = this.findCurrentLeader();
              if (leader) {
                const response = await axios.get(`${leader.url}/api/products`);
                return response.data;
              }
            }
            return this.products;
          },
          { threshold: 3, timeout: 2000 }
        );

        this.vectorClock.tick();
        this.emitLog(`Products list requested (consistency: ${this.consistencyLevel})`);
        res.json(products);
      } catch (error) {
        this.emitLog(`Error fetching products: ${error.message}`);
        res.status(500).json({ error: 'Service temporarily unavailable' });
      }
    });

    // Enhanced orders endpoint with distributed locking and event sourcing
    this.app.post('/api/orders', async (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      if (!this.isLeader) {
        return res.status(400).json({ 
          error: 'Orders must be processed by the leader',
          currentLeader: this.currentLeader,
          redirectTo: this.findCurrentLeader()?.url
        });
      }

      const startTime = Date.now();
      let lockAcquired = false;

      try {
        const { items, customerId, customerInfo } = req.body;
        
        if (!items || !Array.isArray(items) || items.length === 0) {
          return res.status(400).json({ error: 'Invalid order items' });
        }

        // Create order with vector clock
        const orderClock = this.vectorClock.tick();
        const orderId = uuidv4();

        // Record order creation event
        this.eventStore.appendEvent({
          type: 'ORDER_CREATION_STARTED',
          aggregateId: orderId,
          data: { orderId, items, customerId, vectorClock: orderClock }
        });

        // Use distributed locking for product inventory
        const resourceId = `inventory-${items.map(i => i.productId).join('-')}`;
        
        try {
          // Acquire distributed lock
          const lockId = await this.acquireDistributedLock(resourceId);
          lockAcquired = true;
          
          this.emitLog(`Acquired distributed lock for ${resourceId}`);

          // Validate stock with vector clock ordering
          const validationResult = await this.validateStockWithOrdering(items, orderClock);
          if (!validationResult.valid) {
            throw new Error(validationResult.error);
          }

          // Process the order with event sourcing
          const order = await this.processOrderWithEventSourcing(orderId, items, customerId, customerInfo, orderClock);

          // Replicate using event sourcing
          await this.replicateOrderEvents(orderId);

          // Release distributed lock
          await this.releaseDistributedLock(resourceId, lockId);
          lockAcquired = false;

          const responseTime = Date.now() - startTime;
          this.emitLog(`Order ${orderId} processed successfully in ${responseTime}ms`);
          
          this.emitSystemUpdate();
          res.status(201).json({
            ...order,
            processingTime: responseTime,
            vectorClock: orderClock
          });

        } catch (lockError) {
          if (lockAcquired) {
            await this.releaseDistributedLock(resourceId, null);
          }
          throw lockError;
        }

      } catch (error) {
        this.metrics.failedOperations++;
        this.eventStore.appendEvent({
          type: 'ORDER_CREATION_FAILED',
          aggregateId: 'system',
          data: { error: error.message, serverId: this.serverId }
        });
        
        this.emitLog(`Order processing failed: ${error.message}`);
        res.status(400).json({ error: error.message });
      }
    });

    // CAP Theorem demonstration endpoints
    this.app.post('/api/system/partition', (req, res) => {
      const { nodeIds } = req.body;
      nodeIds.forEach(nodeId => this.networkPartitions.add(nodeId));
      this.emitLog(`Network partition created with nodes: ${nodeIds.join(', ')}`);
      res.json({ message: 'Network partition created', partitions: Array.from(this.networkPartitions) });
    });

    this.app.post('/api/system/heal-partition', (req, res) => {
      this.networkPartitions.clear();
      this.emitLog('All network partitions healed');
      res.json({ message: 'Network partitions healed' });
    });

    this.app.post('/api/system/consistency-level', (req, res) => {
      const { level } = req.body;
      if (['strong', 'eventual', 'weak'].includes(level)) {
        this.consistencyLevel = level;
        this.emitLog(`Consistency level changed to: ${level}`);
        res.json({ message: `Consistency level set to ${level}` });
      } else {
        res.status(400).json({ error: 'Invalid consistency level' });
      }
    });

    // Advanced monitoring endpoints
    this.app.get('/api/system/metrics', (req, res) => {
      res.json(this.getDetailedMetrics());
    });

    this.app.get('/api/system/events', (req, res) => {
      const { type, limit = 50 } = req.query;
      let events = type ? this.eventStore.getEventsByType(type) : this.eventStore.events;
      events = events.slice(-limit);
      res.json(events);
    });

    // Keep existing endpoints but enhance them
    this.setupExistingRoutes();
  }

  async acquireDistributedLock(resourceId) {
    // Simplified distributed lock implementation
    // In production, would use more sophisticated algorithm
    return new Promise((resolve) => {
      const lockId = `lock-${this.serverId}-${Date.now()}`;
      setTimeout(() => resolve(lockId), 100); // Simulate lock acquisition
    });
  }

  async releaseDistributedLock(resourceId, lockId) {
    // Simplified lock release
    return Promise.resolve();
  }

  async validateStockWithOrdering(items, orderClock) {
    for (const item of items) {
      const product = this.products.find(p => p.id === item.productId);
      if (!product) {
        return { valid: false, error: `Product ${item.productId} not found` };
      }
      if (product.totalStock < item.quantity) {
        return { valid: false, error: `Insufficient stock for product ${item.productId}` };
      }
    }
    return { valid: true };
  }

  async processOrderWithEventSourcing(orderId, items, customerId, customerInfo, orderClock) {
    // Create order object
    const order = {
      id: orderId,
      customerId,
      customerInfo,
      items: items.map(item => ({
        ...item,
        productName: this.products.find(p => p.id === item.productId)?.name
      })),
      status: 'processing',
      createdAt: new Date().toISOString(),
      vectorClock: orderClock,
      serverId: this.serverId
    };

    // Record order creation event
    this.eventStore.appendEvent({
      type: 'ORDER_CREATED',
      aggregateId: orderId,
      data: { order }
    });

    // Update inventory with events
    for (const item of items) {
      const product = this.products.find(p => p.id === item.productId);
      const oldStock = { ...product.stock };
      
      // Reduce stock across warehouses
      let remainingQuantity = item.quantity;
      for (const warehouse of Object.keys(product.stock)) {
        if (remainingQuantity <= 0) break;
        
        const available = product.stock[warehouse];
        const toReduce = Math.min(available, remainingQuantity);
        product.stock[warehouse] -= toReduce;
        remainingQuantity -= toReduce;
      }
      
      product.totalStock = dataHelpers.calculateTotalStock(product);
      this.dataVersion++;

      // Record stock reduction event
      this.eventStore.appendEvent({
        type: 'PRODUCT_STOCK_REDUCED',
        aggregateId: item.productId,
        data: {
          productId: item.productId,
          orderId: orderId,
          quantityReduced: item.quantity,
          oldStock,
          newStock: product.stock,
          newTotalStock: product.totalStock,
          vectorClock: orderClock
        }
      });
    }

    this.orders.push(order);
    
    // Complete order
    order.status = 'completed';
    this.eventStore.appendEvent({
      type: 'ORDER_COMPLETED',
      aggregateId: orderId,
      data: { orderId, completedAt: new Date().toISOString() }
    });

    return order;
  }

  async replicateOrderEvents(orderId) {
    const orderEvents = this.eventStore.getEventsForAggregate(orderId);
    const systemEvents = this.eventStore.getEventsByType('PRODUCT_STOCK_REDUCED')
      .filter(e => e.data.orderId === orderId);

    const allOrderEvents = [...orderEvents, ...systemEvents];

    await this.replicateToFollowers({
      type: 'EVENT_REPLICATION',
      events: allOrderEvents,
      dataVersion: this.dataVersion
    });
  }

  findCurrentLeader() {
    if (this.isLeader) {
      return { url: `http://localhost:${this.port}`, serverId: this.serverId };
    }
    
    for (const [id, status] of this.peerStatus.entries()) {
      if (status.isLeader && status.isOnline) {
        return { url: status.url, serverId: parseInt(id) };
      }
    }
    return null;
  }

  setupExistingRoutes() {
    // Enhanced crash simulation with event sourcing
    this.app.post('/api/servers/:id/crash', (req, res) => {
      const targetId = parseInt(req.params.id);
      
      if (targetId === this.serverId) {
        this.eventStore.appendEvent({
          type: 'SERVER_CRASH_INITIATED',
          aggregateId: 'system',
          data: { serverId: this.serverId, timestamp: Date.now() }
        });
        
        this.emitLog(`Server ${this.serverId} is simulating a crash!`);
        this.simulateCrash();
        res.json({ message: `Server ${this.serverId} crashed` });
      } else {
        res.status(400).json({ error: 'Invalid server ID' });
      }
    });

    // Internal replication with event sourcing
    this.app.post('/internal/replicate', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      try {
        const { type, events, dataVersion } = req.body;
        
        if (type === 'EVENT_REPLICATION') {
          // Import events and rebuild state
          this.eventStore.importEvents(events);
          this.rebuildStateFromEvents();
          this.dataVersion = Math.max(this.dataVersion, dataVersion);
          
          this.emitLog(`Replicated ${events.length} events from leader`);
          this.emitSystemUpdate();
        }

        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Enhanced heartbeat with vector clocks
    this.app.post('/internal/heartbeat', (req, res) => {
      if (this.isCrashed) {
        return res.status(503).json({ error: 'Server is crashed' });
      }

      const { serverId, isLeader, timestamp, vectorClock } = req.body;
      
      if (this.peerStatus.has(serverId)) {
        // Update vector clock
        if (vectorClock) {
          this.vectorClock.update(vectorClock);
        }
        
        this.peerStatus.set(serverId, {
          ...this.peerStatus.get(serverId),
          isOnline: true,
          lastSeen: timestamp,
          isLeader: isLeader,
          vectorClock: vectorClock || new Array(this.nodeCount).fill(0)
        });
        
        if (isLeader && !this.isLeader) {
          this.currentLeader = serverId;
        }
      }

      res.json({ 
        serverId: this.serverId,
        isLeader: this.isLeader,
        timestamp: Date.now(),
        vectorClock: this.vectorClock.getCopy()
      });
    });
  }

  rebuildStateFromEvents() {
    // Rebuild orders from events
    const orderEvents = this.eventStore.getEventsByType('ORDER_CREATED');
    this.orders = orderEvents.map(event => event.data.order);

    // Rebuild product state from events
    const stockEvents = this.eventStore.getEventsByType('PRODUCT_STOCK_REDUCED');
    const productUpdates = new Map();

    stockEvents.forEach(event => {
      const { productId, newStock, newTotalStock } = event.data;
      productUpdates.set(productId, { newStock, newTotalStock });
    });

    // Apply updates to products
    productUpdates.forEach((update, productId) => {
      const product = this.products.find(p => p.id === productId);
      if (product) {
        product.stock = update.newStock;
        product.totalStock = update.newTotalStock;
      }
    });
  }

  // Continue with enhanced distributed services...
  startDistributedServices() {
    this.startEnhancedHeartbeat();
    this.startHealthCheck();
    this.startPerformanceMonitoring();
  }

  startEnhancedHeartbeat() {
    setInterval(async () => {
      if (this.isCrashed) return;

      const heartbeatClock = this.vectorClock.tick();
      const heartbeatData = {
        serverId: this.serverId,
        isLeader: this.isLeader,
        timestamp: Date.now(),
        vectorClock: heartbeatClock
      };

      // Send heartbeats with circuit breaker protection
      for (const [peerId, peerInfo] of this.peerStatus.entries()) {
        if (this.networkPartitions.has(parseInt(peerId))) {
          continue; // Skip partitioned nodes
        }

        try {
          const response = await this.circuitBreakers.execute(
            `heartbeat-${peerId}`,
            async () => {
              return axios.post(`${peerInfo.url}/internal/heartbeat`, heartbeatData, { timeout: 2000 });
            },
            { threshold: 3, timeout: 2000 }
          );

          const responseData = response.data;
          this.vectorClock.update(responseData.vectorClock || new Array(this.nodeCount).fill(0));
          
          this.peerStatus.set(peerId, {
            ...peerInfo,
            isOnline: true,
            lastSeen: Date.now(),
            vectorClock: responseData.vectorClock
          });

        } catch (error) {
          this.peerStatus.set(peerId, {
            ...peerInfo,
            isOnline: false
          });
        }
      }
    }, 2000);
  }

  startHealthCheck() {
    setInterval(() => {
      if (this.isCrashed) return;

      const now = Date.now();
      const timeout = 6000; // 6 second timeout

      // Enhanced leader failure detection
      if (!this.isLeader && this.currentLeader && !this.electionInProgress) {
        const leaderStatus = this.peerStatus.get(this.currentLeader);
        if (leaderStatus && (now - leaderStatus.lastSeen) > timeout) {
          this.emitLog(`Leader ${this.currentLeader} appears to be down. Starting election...`);
          this.startEnhancedElection();
        }
      }

      // Update peer statuses
      for (const [peerId, peerInfo] of this.peerStatus.entries()) {
        if (peerInfo.isOnline && (now - peerInfo.lastSeen) > timeout) {
          this.peerStatus.set(peerId, { ...peerInfo, isOnline: false });
          this.emitLog(`Peer ${peerId} is now considered offline`);
        }
      }

      this.emitSystemUpdate();
    }, 1000);
  }

  startPerformanceMonitoring() {
    setInterval(() => {
      this.updateThroughput();
      this.emitPerformanceMetrics();
    }, 5000); // Every 5 seconds
  }

  startEnhancedElection() {
    if (this.electionInProgress) return;
    
    this.electionInProgress = true;
    const electionClock = this.vectorClock.tick();
    
    this.eventStore.appendEvent({
      type: 'LEADER_ELECTION_STARTED',
      aggregateId: 'system',
      data: {
        initiatorId: this.serverId,
        vectorClock: electionClock,
        reason: 'Leader failure detected'
      }
    });

    this.emitLog(`Starting Enhanced Bully Algorithm election from server ${this.serverId}`);
    
    const onlinePeers = Array.from(this.peerStatus.entries())
      .filter(([id, status]) => status.isOnline && !this.networkPartitions.has(parseInt(id)));
    
    const higherIdPeers = onlinePeers.filter(([id]) => parseInt(id) > this.serverId);

    if (higherIdPeers.length === 0) {
      // No higher ID servers, become leader
      setTimeout(() => this.becomeEnhancedLeader(), 1000);
    } else {
      this.emitLog(`Found ${higherIdPeers.length} higher ID servers, waiting for their response...`);
      
      // In a real implementation, would send election messages and wait for responses
      setTimeout(() => {
        if (this.electionInProgress) {
          this.becomeEnhancedLeader();
        }
      }, 4000);
    }
  }

  becomeEnhancedLeader() {
    if (this.isCrashed) return;
    
    this.isLeader = true;
    this.currentLeader = this.serverId;
    this.electionInProgress = false;
    
    const leadershipClock = this.vectorClock.tick();
    
    this.eventStore.appendEvent({
      type: 'SERVER_ELECTED_LEADER',
      aggregateId: 'system',
      data: {
        serverId: this.serverId,
        vectorClock: leadershipClock,
        electionTime: Date.now()
      }
    });
    
    this.emitLog(`Server ${this.serverId} has become the new leader!`);
    this.notifyPeersOfNewLeader();
    this.emitSystemUpdate();
  }

  async notifyPeersOfNewLeader() {
    const leadershipData = {
      serverId: this.serverId,
      isLeader: true,
      timestamp: Date.now(),
      vectorClock: this.vectorClock.getCopy()
    };

    const onlinePeers = Array.from(this.peerStatus.entries())
      .filter(([id, status]) => status.isOnline && !this.networkPartitions.has(parseInt(id)));

    for (const [peerId, peerInfo] of onlinePeers) {
      try {
        await axios.post(`${peerInfo.url}/internal/heartbeat`, leadershipData, { timeout: 2000 });
      } catch (error) {
        this.emitLog(`Failed to notify peer ${peerId} of leadership`);
      }
    }
  }

  async replicateToFollowers(data) {
    const onlinePeers = Array.from(this.peerStatus.entries())
      .filter(([id, status]) => status.isOnline && !status.isLeader && !this.networkPartitions.has(parseInt(id)));

    const replicationPromises = onlinePeers.map(async ([id, status]) => {
      try {
        await this.circuitBreakers.execute(
          `replication-${id}`,
          async () => {
            return axios.post(`${status.url}/internal/replicate`, data, { timeout: 3000 });
          },
          { threshold: 2, timeout: 3000 }
        );
        this.emitLog(`Successfully replicated to server ${id}`);
      } catch (error) {
        this.emitLog(`Failed to replicate to server ${id}: ${error.message}`);
        this.peerStatus.set(id, { ...status, isOnline: false });
      }
    });

    await Promise.allSettled(replicationPromises);
  }

  simulateCrash() {
    this.isCrashed = true;
    this.isOnline = false;
    this.isLeader = false;
    this.electionInProgress = false;
    
    this.eventStore.appendEvent({
      type: 'SERVER_CRASHED',
      aggregateId: 'system',
      data: { serverId: this.serverId, crashTime: Date.now() }
    });
    
    this.emitSystemUpdate();
    
    // Simulate recovery after 10 seconds
    setTimeout(() => {
      this.recover();
    }, 10000);
  }

  recover() {
    this.isCrashed = false;
    this.isOnline = true;
    
    this.eventStore.appendEvent({
      type: 'SERVER_RECOVERED',
      aggregateId: 'system',
      data: { serverId: this.serverId, recoveryTime: Date.now() }
    });
    
    this.emitLog(`Server ${this.serverId} has recovered from crash`);
    this.circuitBreakers.resetAll(); // Reset circuit breakers on recovery
    this.emitSystemUpdate();
  }

  // Metrics and monitoring
  updateThroughput() {
    const now = Date.now();
    const timeDiff = now - this.metrics.throughput.startTime;
    if (timeDiff > 0) {
      this.metrics.throughput.ops = (this.metrics.successfulOperations * 1000) / timeDiff;
    }
  }

  getMetrics() {
    return {
      ...this.metrics,
      uptime: Date.now() - this.metrics.systemUptime,
      currentTime: Date.now(),
      consistencyLevel: this.consistencyLevel,
      networkPartitions: Array.from(this.networkPartitions),
      vectorClock: this.vectorClock.getCopy(),
      dataVersion: this.dataVersion
    };
  }

  getDetailedMetrics() {
    return {
      server: this.getMetrics(),
      circuitBreakers: this.circuitBreakers.getAllStatus(),
      eventStore: this.eventStore.getEventStats(),
      distributedSystem: {
        nodeCount: this.nodeCount,
        onlineNodes: Array.from(this.peerStatus.values()).filter(p => p.isOnline).length + 1,
        currentLeader: this.currentLeader,
        electionInProgress: this.electionInProgress,
        vectorClock: this.vectorClock.toString()
      }
    };
  }

  emitPerformanceMetrics() {
    this.io.emit('performance_metrics', this.getDetailedMetrics());
  }

  setupWebSocket() {
    this.io.on('connection', (socket) => {
      this.emitLog(`Admin client connected: ${socket.id}`);
      
      // Send initial comprehensive status
      socket.emit('system_update', this.getSystemStatus());
      socket.emit('performance_metrics', this.getDetailedMetrics());
      
      // Handle admin commands
      socket.on('trigger_election', () => {
        if (!this.isLeader) {
          this.startEnhancedElection();
        }
      });

      socket.on('change_consistency', (level) => {
        if (['strong', 'eventual', 'weak'].includes(level)) {
          this.consistencyLevel = level;
          this.emitLog(`Consistency level changed to: ${level} by admin`);
        }
      });

      socket.on('create_partition', (nodeIds) => {
        nodeIds.forEach(id => this.networkPartitions.add(id));
        this.emitLog(`Network partition created by admin: ${nodeIds.join(', ')}`);
        this.emitSystemUpdate();
      });

      socket.on('disconnect', () => {
        this.emitLog(`Admin client disconnected: ${socket.id}`);
      });
    });
  }

  // Utility methods
  extractServerIdFromUrl(url) {
    const match = url.match(/:(\d+)/);
    return match ? parseInt(match[1]) - 3000 : null;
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
      electionInProgress: this.electionInProgress,
      vectorClock: this.vectorClock.getCopy(),
      dataVersion: this.dataVersion,
      consistencyLevel: this.consistencyLevel,
      networkPartitions: Array.from(this.networkPartitions),
      peers: Array.from(this.peerStatus.entries()).map(([id, status]) => ({
        serverId: parseInt(id),
        ...status
      })),
      timestamp: Date.now(),
      totalOrders: this.orders.length,
      totalProducts: this.products.length,
      metrics: this.getMetrics()
    };
  }

  start() {
    this.server.listen(this.port, () => {
      console.log(`🚀 Enhanced Stock Inventory Server ${this.serverId} running on port ${this.port}`);
      console.log(`📊 Role: ${this.isLeader ? 'LEADER' : 'FOLLOWER'}`);
      console.log(`🔗 Peers: ${this.peers.join(', ') || 'None'}`);
      console.log(`🎯 Distributed Systems Features: Vector Clocks, Event Sourcing, Circuit Breakers, CAP Theorem`);
      
      this.emitLog(`Enhanced server ${this.serverId} started successfully with distributed systems features`);
      this.emitSystemUpdate();
    });
  }
}

// Start the enhanced server
const server = new EnhancedDistributedStockServer();
server.start();

module.exports = EnhancedDistributedStockServer;