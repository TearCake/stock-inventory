/**
 * Distributed Lock Manager using Ricart-Agrawala Algorithm
 * Provides mutual exclusion across distributed nodes
 */

class DistributedLockManager {
  constructor(nodeId, nodeCount, communicationLayer) {
    this.nodeId = nodeId;
    this.nodeCount = nodeCount;
    this.communication = communicationLayer;
    
    // Lock state
    this.requestingCS = false;  // Requesting Critical Section
    this.inCS = false;          // In Critical Section
    this.deferredReplies = new Set(); // Deferred reply queue
    this.pendingRequests = new Map(); // Resource -> request details
    this.lockQueue = []; // Queue of lock requests
    
    this.setupMessageHandlers();
  }

  setupMessageHandlers() {
    this.communication.on('lock_request', this.handleLockRequest.bind(this));
    this.communication.on('lock_reply', this.handleLockReply.bind(this));
    this.communication.on('lock_release', this.handleLockRelease.bind(this));
  }

  // Request lock for a resource
  async requestLock(resourceId, priority = Date.now()) {
    if (this.pendingRequests.has(resourceId)) {
      throw new Error(`Already requesting lock for resource ${resourceId}`);
    }

    const requestId = `${this.nodeId}-${Date.now()}-${Math.random()}`;
    const request = {
      requestId,
      resourceId,
      nodeId: this.nodeId,
      timestamp: Date.now(),
      priority,
      repliesReceived: 0,
      repliesNeeded: this.nodeCount - 1
    };

    this.pendingRequests.set(resourceId, request);
    this.requestingCS = true;

    // Broadcast lock request to all nodes
    const message = {
      type: 'lock_request',
      requestId,
      resourceId,
      nodeId: this.nodeId,
      timestamp: request.timestamp,
      priority
    };

    await this.communication.broadcastToAllNodes(message);

    // Wait for replies from all nodes
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(resourceId);
        this.requestingCS = false;
        reject(new Error(`Lock request timeout for resource ${resourceId}`));
      }, 10000); // 10 second timeout

      const checkReplies = () => {
        const req = this.pendingRequests.get(resourceId);
        if (req && req.repliesReceived >= req.repliesNeeded) {
          clearTimeout(timeout);
          this.inCS = true;
          this.requestingCS = false;
          resolve(requestId);
        } else {
          setTimeout(checkReplies, 100);
        }
      };

      checkReplies();
    });
  }

  // Release lock for a resource
  async releaseLock(resourceId, requestId) {
    const request = this.pendingRequests.get(resourceId);
    if (!request || request.requestId !== requestId) {
      throw new Error(`Invalid lock release for resource ${resourceId}`);
    }

    this.inCS = false;
    this.pendingRequests.delete(resourceId);

    // Send release message to all nodes
    const message = {
      type: 'lock_release',
      requestId,
      resourceId,
      nodeId: this.nodeId,
      timestamp: Date.now()
    };

    await this.communication.broadcastToAllNodes(message);

    // Send deferred replies
    for (const deferredNodeId of this.deferredReplies) {
      await this.communication.sendToNode(deferredNodeId, {
        type: 'lock_reply',
        resourceId,
        nodeId: this.nodeId,
        timestamp: Date.now()
      });
    }
    this.deferredReplies.clear();
  }

  // Handle incoming lock request
  async handleLockRequest(message) {
    const { requestId, resourceId, nodeId, timestamp, priority } = message;

    // Add to queue for ordering
    this.lockQueue.push({
      requestId,
      resourceId,
      nodeId,
      timestamp,
      priority,
      receivedAt: Date.now()
    });

    // Sort queue by priority (lower timestamp = higher priority)
    this.lockQueue.sort((a, b) => {
      if (a.priority === b.priority) {
        return a.nodeId - b.nodeId; // Break ties by node ID
      }
      return a.priority - b.priority;
    });

    const shouldReply = this.shouldReplyToRequest(message);

    if (shouldReply) {
      // Send reply immediately
      await this.communication.sendToNode(nodeId, {
        type: 'lock_reply',
        resourceId,
        nodeId: this.nodeId,
        timestamp: Date.now()
      });
    } else {
      // Defer reply
      this.deferredReplies.add(nodeId);
    }
  }

  // Handle incoming lock reply
  handleLockReply(message) {
    const { resourceId } = message;
    const request = this.pendingRequests.get(resourceId);
    
    if (request) {
      request.repliesReceived++;
    }
  }

  // Handle lock release
  handleLockRelease(message) {
    const { resourceId, nodeId } = message;
    
    // Remove from queue
    this.lockQueue = this.lockQueue.filter(req => 
      !(req.resourceId === resourceId && req.nodeId === nodeId)
    );
  }

  // Determine if we should reply to a lock request
  shouldReplyToRequest(request) {
    const { resourceId, nodeId, priority } = request;
    const ourRequest = this.pendingRequests.get(resourceId);

    // Always reply if we're not requesting the same resource
    if (!ourRequest) {
      return true;
    }

    // If we have lower priority (higher timestamp), defer reply
    if (ourRequest.priority > priority) {
      return false;
    }

    // If same priority, use node ID to break tie
    if (ourRequest.priority === priority && this.nodeId > nodeId) {
      return false;
    }

    return true;
  }

  // Get current lock status
  getLockStatus() {
    return {
      nodeId: this.nodeId,
      requestingCS: this.requestingCS,
      inCS: this.inCS,
      pendingRequests: Array.from(this.pendingRequests.entries()),
      queueLength: this.lockQueue.length,
      deferredReplies: Array.from(this.deferredReplies)
    };
  }
}

module.exports = DistributedLockManager;