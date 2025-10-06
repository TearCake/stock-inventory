/**
 * Vector Clock Implementation for Distributed Systems
 * Used to maintain causal ordering of events across distributed nodes
 */

class VectorClock {
  constructor(nodeId, nodeCount) {
    this.nodeId = nodeId;
    this.clock = new Array(nodeCount).fill(0);
  }

  // Increment local clock on local event
  tick() {
    this.clock[this.nodeId - 1]++;
    return this.getCopy();
  }

  // Update clock when receiving message from another node
  update(receivedClock) {
    for (let i = 0; i < this.clock.length; i++) {
      if (i === this.nodeId - 1) {
        // Increment own clock
        this.clock[i]++;
      } else {
        // Take maximum of local and received
        this.clock[i] = Math.max(this.clock[i], receivedClock[i]);
      }
    }
    return this.getCopy();
  }

  // Compare two vector clocks
  compare(otherClock) {
    let less = true;
    let greater = true;
    
    for (let i = 0; i < this.clock.length; i++) {
      if (this.clock[i] > otherClock[i]) {
        less = false;
      }
      if (this.clock[i] < otherClock[i]) {
        greater = false;
      }
    }

    if (less && !greater) return -1;  // this happened before other
    if (greater && !less) return 1;  // this happened after other
    if (!less && !greater) {
      // Check if equal
      const equal = this.clock.every((val, i) => val === otherClock[i]);
      return equal ? 0 : null;  // concurrent if not equal
    }
    return null; // concurrent
  }

  // Check if this clock happened before another
  happensBefore(otherClock) {
    return this.compare(otherClock) === -1;
  }

  // Check if events are concurrent
  isConcurrent(otherClock) {
    return this.compare(otherClock) === null;
  }

  getCopy() {
    return [...this.clock];
  }

  toString() {
    return `[${this.clock.join(', ')}]`;
  }
}

module.exports = VectorClock;