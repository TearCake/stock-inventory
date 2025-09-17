# 🏗️ System Architecture Overview

## Distributed Stock Inventory Management System

This document provides a detailed technical overview of the distributed stock inventory management system architecture.

## System Components

### 1. Backend Cluster (Node.js + Express)
**Purpose**: Distributed data processing and API services
**Ports**: 3001 (Leader), 3002-3003 (Followers)

**Key Features**:
- Leader-Follower architecture with automatic failover
- Bully Algorithm for leader election
- Real-time data replication across nodes
- Pessimistic locking for concurrency control
- WebSocket communication for real-time updates

**Core Services**:
- REST API endpoints for products and orders
- Internal replication mechanisms
- Heartbeat monitoring system
- Crash simulation and recovery

### 2. Admin UI - Mission Control (React + Material-UI)
**Purpose**: Real-time system monitoring and administration
**Port**: 3000

**Key Features**:
- Live system status dashboard
- Real-time log streaming via WebSocket
- Server crash simulation controls
- Product inventory management
- Order processing monitoring
- Performance metrics visualization

**Pages**:
- Dashboard: System overview and controls
- Products: Inventory management with DataGrid
- Orders: Order processing and testing

### 3. Client UI - E-commerce Storefront (React + Tailwind CSS)
**Purpose**: Customer-facing shopping interface
**Port**: 3004

**Key Features**:
- Modern responsive design
- Real-time inventory tracking
- Shopping cart with persistent storage
- Complete checkout flow
- Product catalog with filtering
- Stock status indicators

**Pages**:
- Product Listing: Browse and filter products
- Product Detail: Detailed product information
- Shopping Cart: Cart management
- Checkout: Complete order processing

### 4. Shared Components
**Purpose**: Common data and utilities
**Location**: `/shared/` directory

**Contains**:
- Mock product data
- Helper functions
- System configuration
- Common constants

## Data Flow Architecture

```
Customer Actions (Client UI)
    ↓
Order Submission
    ↓
Leader Backend Server
    ↓
Concurrency Control (Product Locking)
    ↓
Order Processing
    ↓
Data Replication to Followers
    ↓
Real-time Updates via WebSocket
    ↓
Admin Dashboard + Client UI Updates
```

## Distributed Systems Features

### Leader Election (Bully Algorithm)
1. **Initial State**: Server 1 starts as leader
2. **Failure Detection**: Heartbeat timeouts trigger election
3. **Election Process**: Highest SERVER_ID becomes leader
4. **Notification**: New leader notifies all peers
5. **Service Resumption**: Operations continue with new leader

### Data Replication
1. **Write Operations**: Only leader processes writes
2. **Immediate Replication**: Leader sends updates to all followers
3. **Consistency Model**: Eventually consistent with immediate replication
4. **Conflict Resolution**: Leader authoritative for all changes

### Fault Tolerance
1. **Health Monitoring**: Continuous heartbeat exchange
2. **Automatic Detection**: 5-second timeout for failure detection
3. **Graceful Degradation**: System continues with remaining nodes
4. **Automatic Recovery**: Crashed servers rejoin cluster automatically

### Concurrency Control
1. **Pessimistic Locking**: Products locked during order processing
2. **Conflict Prevention**: Multiple simultaneous orders handled safely
3. **Deadlock Avoidance**: Timeout-based lock release
4. **Error Handling**: Graceful failure with user feedback

## Technology Stack

### Backend Technologies
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **Socket.io**: Real-time communication
- **Axios**: HTTP client for inter-server communication
- **UUID**: Unique identifier generation

### Frontend Technologies
- **React 18**: Frontend framework with hooks
- **Material-UI (MUI)**: Component library for admin UI
- **Tailwind CSS**: Utility-first styling for client UI
- **React Router**: Client-side routing
- **Recharts**: Data visualization
- **Context API**: State management

### Development Tools
- **Create React App**: React application bootstrapping
- **PostCSS**: CSS processing
- **Autoprefixer**: CSS vendor prefixing
- **ESLint**: Code linting
- **Prettier**: Code formatting

## Security Considerations

### Authentication & Authorization
- Currently using mock authentication
- Customer identification via temporary IDs
- Admin access unrestricted (development mode)

### Data Protection
- Input validation on all endpoints
- Error handling prevents information leakage
- CORS configuration for cross-origin requests

### Network Security
- Internal API endpoints protected from external access
- WebSocket connections validated
- Rate limiting considerations for production

## Performance Characteristics

### Scalability
- **Horizontal Scaling**: Add more backend servers as needed
- **Load Distribution**: Read operations can be distributed
- **Write Bottleneck**: Single leader handles all writes
- **Database-less**: In-memory storage for demonstration

### Latency Optimization
- **Real-time Updates**: WebSocket for instant notifications
- **Client Caching**: Product data cached on frontend
- **Efficient APIs**: Minimal data transfer
- **Connection Pooling**: Persistent WebSocket connections

### Throughput Considerations
- **Concurrent Orders**: Handled via locking mechanism
- **Replication Speed**: Immediate async replication
- **UI Responsiveness**: Non-blocking operations
- **Error Recovery**: Fast failover mechanisms

## Monitoring & Observability

### Logging
- **Structured Logging**: Consistent log format across services
- **Real-time Streaming**: Live logs in admin dashboard
- **Event Tracking**: All distributed events logged
- **Error Reporting**: Detailed error information

### Metrics
- **System Health**: Server status and connectivity
- **Performance Data**: Order processing times
- **Business Metrics**: Inventory levels and sales
- **Custom Charts**: Visual performance monitoring

### Debugging
- **Server Identification**: Clear server ID in all operations
- **Request Tracing**: Track requests across servers
- **State Inspection**: Real-time system state visibility
- **Crash Simulation**: Controlled failure testing

## Deployment Considerations

### Development Setup
- **Local Development**: All services run on localhost
- **Port Configuration**: Services on different ports
- **Environment Variables**: Configuration via env vars
- **Hot Reload**: Development servers with live reload

### Production Readiness
- **Database Integration**: Replace in-memory storage
- **Authentication System**: Implement proper auth
- **Load Balancing**: Add reverse proxy for scaling
- **Monitoring**: Add comprehensive monitoring stack
- **Security Hardening**: Implement security best practices

This architecture demonstrates enterprise-level distributed systems concepts in a practical, educational context while maintaining modern web development standards.