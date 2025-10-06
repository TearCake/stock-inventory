/**
 * Event Sourcing Implementation
 * Stores all changes as a sequence of events for audit trail and state reconstruction
 */

class EventStore {
  constructor() {
    this.events = [];
    this.snapshots = new Map(); // Resource ID -> latest snapshot
    this.subscribers = new Map(); // Event type -> callback functions
  }

  // Append new event to the store
  appendEvent(event) {
    const enrichedEvent = {
      ...event,
      eventId: this.generateEventId(),
      timestamp: Date.now(),
      version: this.events.length + 1
    };

    this.events.push(enrichedEvent);
    this.notifySubscribers(enrichedEvent);
    
    return enrichedEvent;
  }

  // Get all events for a specific aggregate
  getEventsForAggregate(aggregateId, fromVersion = 0) {
    return this.events.filter(event => 
      event.aggregateId === aggregateId && event.version > fromVersion
    );
  }

  // Get events by type
  getEventsByType(eventType) {
    return this.events.filter(event => event.type === eventType);
  }

  // Create snapshot of current state
  createSnapshot(aggregateId, state) {
    const snapshot = {
      aggregateId,
      state: JSON.parse(JSON.stringify(state)), // Deep copy
      version: this.events.filter(e => e.aggregateId === aggregateId).length,
      timestamp: Date.now()
    };

    this.snapshots.set(aggregateId, snapshot);
    return snapshot;
  }

  // Rebuild state from events (with optional snapshot)
  rebuildState(aggregateId, initialState = {}) {
    const snapshot = this.snapshots.get(aggregateId);
    let state = snapshot ? snapshot.state : initialState;
    let fromVersion = snapshot ? snapshot.version : 0;

    const events = this.getEventsForAggregate(aggregateId, fromVersion);
    
    for (const event of events) {
      state = this.applyEvent(state, event);
    }

    return state;
  }

  // Apply event to state (event handlers)
  applyEvent(state, event) {
    const newState = JSON.parse(JSON.stringify(state)); // Deep copy

    switch (event.type) {
      case 'PRODUCT_STOCK_REDUCED':
        if (newState.products) {
          const product = newState.products.find(p => p.id === event.data.productId);
          if (product) {
            product.stock = event.data.newStock;
            product.totalStock = event.data.newTotalStock;
          }
        }
        break;

      case 'ORDER_CREATED':
        if (!newState.orders) newState.orders = [];
        newState.orders.push(event.data.order);
        break;

      case 'SERVER_ELECTED_LEADER':
        newState.currentLeader = event.data.serverId;
        break;

      case 'SERVER_CRASHED':
        if (!newState.serverHistory) newState.serverHistory = [];
        newState.serverHistory.push({
          serverId: event.data.serverId,
          action: 'crashed',
          timestamp: event.timestamp
        });
        break;

      case 'SERVER_RECOVERED':
        if (!newState.serverHistory) newState.serverHistory = [];
        newState.serverHistory.push({
          serverId: event.data.serverId,
          action: 'recovered',
          timestamp: event.timestamp
        });
        break;

      default:
        // Unknown event type, return state unchanged
        break;
    }

    return newState;
  }

  // Subscribe to events
  subscribe(eventType, callback) {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType).push(callback);
  }

  // Notify subscribers of new events
  notifySubscribers(event) {
    const callbacks = this.subscribers.get(event.type) || [];
    callbacks.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error(`Error in event subscriber for ${event.type}:`, error);
      }
    });

    // Also notify wildcard subscribers
    const wildcardCallbacks = this.subscribers.get('*') || [];
    wildcardCallbacks.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error(`Error in wildcard event subscriber:`, error);
      }
    });
  }

  // Get event statistics
  getEventStats() {
    const stats = {
      totalEvents: this.events.length,
      eventsByType: {},
      eventsByAggregate: {},
      latestEvents: this.events.slice(-10)
    };

    this.events.forEach(event => {
      // Count by type
      stats.eventsByType[event.type] = (stats.eventsByType[event.type] || 0) + 1;
      
      // Count by aggregate
      if (event.aggregateId) {
        stats.eventsByAggregate[event.aggregateId] = 
          (stats.eventsByAggregate[event.aggregateId] || 0) + 1;
      }
    });

    return stats;
  }

  // Export events for backup/replication
  exportEvents(fromVersion = 0) {
    return this.events.filter(event => event.version > fromVersion);
  }

  // Import events (for replication)
  importEvents(events) {
    events.forEach(event => {
      // Ensure we don't duplicate events
      const exists = this.events.some(existing => existing.eventId === event.eventId);
      if (!exists) {
        this.events.push(event);
      }
    });

    // Sort by version to maintain order
    this.events.sort((a, b) => a.version - b.version);
  }

  generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = EventStore;