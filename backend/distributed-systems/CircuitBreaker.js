/**
 * Circuit Breaker Pattern Implementation
 * Prevents cascading failures in distributed systems
 */

class CircuitBreaker {
  constructor(options = {}) {
    this.threshold = options.threshold || 5;           // Failures before opening
    this.timeout = options.timeout || 60000;          // Time to wait before half-open (ms)
    this.monitoringPeriod = options.monitoringPeriod || 10000; // Monitoring window (ms)
    this.name = options.name || 'CircuitBreaker';
    
    this.state = 'CLOSED';  // CLOSED, OPEN, HALF_OPEN
    this.failureCount = 0;
    this.lastFailureTime = null;
    this.nextAttempt = null;
    this.successCount = 0;
    
    // Statistics
    this.stats = {
      requests: 0,
      successes: 0,
      failures: 0,
      timeouts: 0,
      circuitOpened: 0,
      stateChanges: []
    };

    this.startMonitoring();
  }

  // Execute function with circuit breaker protection
  async execute(asyncFunction, ...args) {
    this.stats.requests++;

    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttempt) {
        throw new Error(`Circuit breaker ${this.name} is OPEN. Next attempt at ${new Date(this.nextAttempt)}`);
      } else {
        this.setState('HALF_OPEN');
      }
    }

    try {
      const result = await this.callWithTimeout(asyncFunction, args);
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure(error);
      throw error;
    }
  }

  // Call function with timeout
  async callWithTimeout(asyncFunction, args) {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        this.stats.timeouts++;
        reject(new Error(`Circuit breaker timeout for ${this.name}`));
      }, this.timeout);
    });

    return Promise.race([
      asyncFunction(...args),
      timeoutPromise
    ]);
  }

  // Handle successful execution
  onSuccess() {
    this.stats.successes++;
    this.failureCount = 0;
    this.successCount++;
    
    if (this.state === 'HALF_OPEN') {
      // Consider successful after a few successes in half-open state
      if (this.successCount >= 3) {
        this.setState('CLOSED');
        this.successCount = 0;
      }
    }
  }

  // Handle failed execution
  onFailure(error) {
    this.stats.failures++;
    this.failureCount++;
    this.lastFailureTime = Date.now();
    this.successCount = 0;

    if (this.state === 'HALF_OPEN' || this.failureCount >= this.threshold) {
      this.setState('OPEN');
      this.nextAttempt = Date.now() + this.timeout;
      this.stats.circuitOpened++;
    }
  }

  // Change circuit breaker state
  setState(newState) {
    const oldState = this.state;
    this.state = newState;
    
    this.stats.stateChanges.push({
      from: oldState,
      to: newState,
      timestamp: Date.now(),
      failureCount: this.failureCount
    });

    console.log(`Circuit breaker ${this.name} state changed: ${oldState} -> ${newState}`);
  }

  // Get current status
  getStatus() {
    return {
      name: this.name,
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      nextAttempt: this.nextAttempt,
      stats: this.stats
    };
  }

  // Reset circuit breaker
  reset() {
    this.setState('CLOSED');
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
    this.nextAttempt = null;
  }

  // Start monitoring and auto-reset
  startMonitoring() {
    setInterval(() => {
      // Reset failure count periodically if in closed state
      if (this.state === 'CLOSED' && this.failureCount > 0) {
        const timeSinceLastFailure = Date.now() - (this.lastFailureTime || 0);
        if (timeSinceLastFailure > this.monitoringPeriod) {
          this.failureCount = Math.max(0, this.failureCount - 1);
        }
      }
    }, this.monitoringPeriod);
  }

  // Get health metrics
  getHealthMetrics() {
    const total = this.stats.requests;
    const successRate = total > 0 ? (this.stats.successes / total) * 100 : 100;
    const failureRate = total > 0 ? (this.stats.failures / total) * 100 : 0;

    return {
      name: this.name,
      state: this.state,
      successRate: Math.round(successRate * 100) / 100,
      failureRate: Math.round(failureRate * 100) / 100,
      totalRequests: total,
      currentFailureCount: this.failureCount,
      isHealthy: this.state !== 'OPEN' && successRate > 80
    };
  }
}

// Circuit Breaker Manager for multiple services
class CircuitBreakerManager {
  constructor() {
    this.breakers = new Map();
  }

  // Create or get circuit breaker for a service
  getBreaker(serviceName, options = {}) {
    if (!this.breakers.has(serviceName)) {
      this.breakers.set(serviceName, new CircuitBreaker({
        ...options,
        name: serviceName
      }));
    }
    return this.breakers.get(serviceName);
  }

  // Execute with circuit breaker protection
  async execute(serviceName, asyncFunction, options = {}, ...args) {
    const breaker = this.getBreaker(serviceName, options);
    return breaker.execute(asyncFunction, ...args);
  }

  // Get status of all circuit breakers
  getAllStatus() {
    const status = {};
    for (const [name, breaker] of this.breakers.entries()) {
      status[name] = breaker.getStatus();
    }
    return status;
  }

  // Get health metrics for all breakers
  getHealthMetrics() {
    const metrics = {};
    for (const [name, breaker] of this.breakers.entries()) {
      metrics[name] = breaker.getHealthMetrics();
    }
    return metrics;
  }

  // Reset all circuit breakers
  resetAll() {
    for (const breaker of this.breakers.values()) {
      breaker.reset();
    }
  }
}

module.exports = { CircuitBreaker, CircuitBreakerManager };