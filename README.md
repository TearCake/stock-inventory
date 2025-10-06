# 🏪 Distributed Stock Inventory Management System

A comprehensive full-stack application demonstrating **10+ advanced distributed systems concepts** with real-time inventory management. This educational project features an enhanced distributed Node.js backend, an interactive admin dashboard with visual distributed systems demonstrations, and a streamlined e-commerce storefront - perfect for academic presentations and learning distributed systems architecture.

## 🎯 System Overview

This project showcases **comprehensive distributed systems concepts** including:

### 🔥 Core Distributed Systems Features
- **👑 Leader Election** using the Enhanced Bully Algorithm with automatic failover
- **📊 CAP Theorem Demonstration** with configurable consistency levels
- **🤝 Distributed Consensus** using Ricart-Agrawala distributed locking
- **⏰ Vector Clocks** for causal event ordering across nodes
- **📚 Event Sourcing** with complete system event history
- **⚡ Circuit Breakers** for fault isolation and cascading failure prevention
- **🔄 Data Replication** with real-time synchronization across server instances
- **🛡️ Fault Tolerance** with automatic recovery and self-healing capabilities
- **🔒 Distributed Locking** for race condition prevention
- **📈 Performance Monitoring** with real-time metrics and visualization

### 🎓 Educational Features
- **🎬 Interactive Demo Scenarios** with automated distributed systems demonstrations
- **🌐 Network Topology Visualization** with real-time node status and connection mapping
- **📖 Concept Explanations** with detailed educational tooltips and step-by-step guides
- **🎯 Professor Demo Mode** with guided scenarios for academic presentations

## 🏗️ Enhanced Distributed Architecture

```
                    🎓 PROFESSOR DEMO MODE ARCHITECTURE
                    
┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│    Client UI        │    │     Admin UI        │    │  Enhanced Backend   │
│   (React 18 +       │    │   (React 18 +       │    │  (Node.js +         │
│   Tailwind CSS)     │    │   Material-UI +     │    │   Express +         │
│                     │    │   Visual Charts)    │    │   Socket.IO)        │
│ • Product Catalog   │    │                     │    │                     │
│ • Shopping Cart     │    │ • DS Dashboard      │    │ • Vector Clocks     │
│ • Simplified        │    │ • Network Topology  │    │ • Event Sourcing    │
│   Checkout          │    │ • Demo Scenarios    │    │ • Circuit Breakers  │
│ • Demo Cart Loader  │    │ • Educational Mode  │    │ • Distributed Locks │
│                     │    │ • Real-time Metrics │    │ • Bully Algorithm   │
│  Port: 3004         │    │  Port: 3000         │    │  Ports: 3001-3003   │
└─────────────────────┘    └─────────────────────┘    └─────────────────────┘
         │                           │                           │
         │         WebSocket + REST API Communication            │
         └───────────────────────────┼───────────────────────────┘
                                     │
              ┌─────────────────────────────────────────┐
              │        DISTRIBUTED BACKEND CLUSTER       │
              │                                         │
              │  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐
              │  │  Server 1   │  │  Server 2   │  │   Server 3    │
              │  │   (Leader)  │  │ (Follower)  │  │  (Follower)   │
              │  │             │  │             │  │               │
              │  │ Port: 3001  │  │ Port: 3002  │  │  Port: 3003   │
              │  │ Vector:[1,0,0] │ Vector:[0,1,0] │ Vector:[0,0,1] │
              │  └─────────────┘  └─────────────┘  └───────────────┘
              │         │               │               │          │
              │         └───────────────┼───────────────┘          │
              │                         │                          │
              │  🔄 Real-time Replication & Consensus             │
              │  ⚡ Circuit Breaker Protection                     │
              │  🔒 Distributed Locking (Ricart-Agrawala)         │
              │  📚 Event Store with Complete Audit Trail         │
              └─────────────────────────────────────────┐
```

## 📁 Enhanced Project Structure

```
stock-inventory/
├── backend/                          # 🔥 Enhanced Distributed Backend
│   ├── server.js                    # Basic distributed server
│   ├── enhanced-server.js           # 🆕 Full DS features server
│   ├── distributed-systems/         # 🆕 DS Algorithm Implementations
│   │   ├── VectorClock.js          #     Vector clock implementation
│   │   ├── EventStore.js           #     Event sourcing system
│   │   ├── CircuitBreaker.js       #     Circuit breaker pattern
│   │   └── DistributedLockManager.js #   Ricart-Agrawala algorithm
│   ├── package.json                # Enhanced with DS dependencies
│   └── .env.example                # Configuration template
├── admin-ui/                        # 🎓 Educational Admin Dashboard
│   ├── src/
│   │   ├── components/
│   │   │   └── DistributedSystemsDashboard.js # 🆕 Interactive DS showcase
│   │   ├── pages/
│   │   │   ├── Dashboard.js        # Enhanced with DS tabs
│   │   │   ├── Products.js         # Inventory management
│   │   │   └── Orders.js           # Order processing monitor
│   │   ├── services/               # API and WebSocket services
│   │   └── hooks/                  # Custom React hooks
│   └── package.json
├── client-ui/                       # 🛒 Streamlined E-commerce
│   ├── src/
│   │   ├── components/             # Product cards, header, footer
│   │   ├── pages/
│   │   │   ├── ProductListing.js   # Enhanced product catalog
│   │   │   ├── ProductDetail.js    # Detailed product view
│   │   │   ├── Cart.js             # Shopping cart management
│   │   │   └── Checkout.js         # 🆕 Simplified one-click checkout
│   │   ├── context/
│   │   │   └── CartContext.js      # Enhanced cart management
│   │   └── services/               # API integration
│   └── package.json
├── shared/                          # Shared utilities
│   └── mockData.js                 # Enhanced product data
├── docs/                           # 🆕 Documentation
│   ├── PROFESSOR_DEMO_GUIDE.md     # 🎓 Step-by-step demo guide
│   ├── DISTRIBUTED_SYSTEMS.md      # DS concepts explanation
│   └── ARCHITECTURE.md             # System architecture details
├── scripts/                        # 🆕 Demo automation
│   ├── START_DEMO.bat             # Windows demo launcher
│   └── start_demo.sh              # Unix demo launcher
└── README.md                       # This comprehensive guide
```

## 🚀 Quick Start Guide

### Prerequisites

- **Node.js** (v16 or higher) - JavaScript runtime
- **npm** or **yarn** - Package managers
- **Modern Browser** - Chrome, Firefox, Safari, or Edge
- **4 Terminal Windows** - For running distributed services

### 🎯 Professor Demo Mode (Recommended)

For the best educational experience, use the enhanced servers with all distributed systems features:

### 1. Install Dependencies

```bash
# Clone and navigate to project
git clone <repository-url>
cd stock-inventory

# Install all dependencies
npm run install-all
# OR manually:
cd backend && npm install
cd ../admin-ui && npm install  
cd ../client-ui && npm install
```

### 2. Start Enhanced Backend Cluster

Open 3 terminal windows for the backend servers:

```bash
# Terminal 1: Enhanced Server 1 (Leader with all DS features)
cd backend
npm run enhanced1

# Terminal 2: Enhanced Server 2 (Follower)
cd backend  
npm run enhanced2

# Terminal 3: Enhanced Server 3 (Follower)
cd backend
npm run enhanced3
```

**What you'll see:**
- 🔄 Leader election process
- ⏰ Vector clock synchronization
- 🔗 Peer discovery and heartbeat establishment
- 📚 Event sourcing initialization
- ⚡ Circuit breaker setup

### 3. Start Enhanced Frontend Applications

```bash
# Terminal 4: Enhanced Admin UI (Educational Dashboard)
cd admin-ui
npm start
# 🎓 Opens at http://localhost:3000
# Features: Interactive DS dashboard, network topology, demo scenarios

# Terminal 5: Streamlined Client UI (E-commerce Demo)
cd client-ui  
npm start
# 🛒 Opens at http://localhost:3004
# Features: Simplified checkout, demo cart loader, DS-powered ordering
```

### 🎬 Quick Demo Setup (30 seconds)

1. **Visit Admin Dashboard** → `http://localhost:3000`
   - Click **"Distributed Systems"** tab
   - See real-time network topology visualization
   - All 3 servers should show as online with Server 1 as leader 👑

2. **Visit Client Storefront** → `http://localhost:3004`
   - Browse products (MacBook Pro, Dell XPS, iPhone, etc.)
   - Add items to cart OR use **"Demo Mode"** for quick testing

3. **Test Checkout Process** → Navigate to `/checkout`
   - If cart is empty, click **"Add Demo Items to Cart"**
   - Click **"🚀 Place Order"** (no forms needed!)
   - Watch distributed systems handle the order in real-time

4. **Monitor Admin Dashboard** → Real-time logs will show:
   - 🔒 Distributed lock acquisition
   - ⏰ Vector clock updates  
   - 📚 Event sourcing recording
   - 🔄 Data replication across nodes

## � Educational Dashboard Features

### Enhanced Admin Dashboard - `http://localhost:3000`

The admin dashboard now includes **dual modes** for comprehensive distributed systems education:

#### 📊 Classic Dashboard Tab
- **System Status**: Real-time cluster health monitoring
- **Live Logs**: Terminal-style system event logging
- **Performance Metrics**: Charts showing orders, requests, and errors
- **Server Management**: Simulate crashes with one-click buttons

#### 🎯 Distributed Systems Tab (⭐ **Professor Demo Mode**)

**🌐 Network Topology Visualization**
- Real-time visual representation of server cluster
- Animated connections showing data flow
- Leader node highlighted with crown 👑
- Node status indicators (Online/Offline)
- Interactive tooltips with server details

**🎬 Interactive Demo Scenarios**
1. **👑 Leader Election Demo** (~2 min)
   - Demonstrates Bully Algorithm in action
   - Automatic leader failure and recovery
   - Step-by-step visual progression

2. **📊 CAP Theorem Demo** (~3 min)  
   - Network partition simulation
   - Consistency vs Availability trade-off demonstration
   - Configurable consistency levels

3. **🤝 Distributed Consensus Demo** (~2.5 min)
   - Ricart-Agrawala distributed locking
   - ACID transaction properties
   - Concurrent request handling

4. **🛡️ Fault Tolerance Demo** (~3 min)
   - Automatic failover demonstration
   - Data replication continuity
   - Self-healing capabilities

**📚 Educational Features**
- **Concept Explanations**: Detailed tooltips and modal dialogs
- **Step-by-step Guides**: Algorithm walkthrough with benefits
- **Real-time Metrics**: Vector clocks, event counts, performance stats
- **Circuit Breaker Status**: Service protection monitoring

### Streamlined Client UI - `http://localhost:3004`

Enhanced for distributed systems demonstration:

**🛒 Simplified Shopping Experience**
- **Demo Cart Loader**: Instantly add test products for quick demos
- **One-Click Checkout**: Streamlined ordering without complex forms
- **Real-time Stock**: Inventory updates from distributed backend
- **DS-Powered Features**: Every action triggers distributed systems concepts

**🎯 Demo-Friendly Features**
- **Quick Add to Cart**: Fast product selection for testing
- **Simplified Checkout**: No address/payment forms - just click "Place Order"
- **Visual Feedback**: Loading states and success messages
- **Error Handling**: Graceful degradation demonstrations

## 🧪 Advanced Distributed Systems Testing

### 🎬 Automated Demo Scenarios (Recommended for Presentations)

#### 1. 👑 Complete Leader Election Demo
```bash
# Use the Interactive Demo Button in Admin UI
1. Navigate to Admin Dashboard → Distributed Systems tab
2. Click "Run Demo" on "Leader Election (Bully Algorithm)"
3. Watch automated sequence:
   - ✅ 3 healthy servers running
   - 💥 Current leader crashes (Server 1)
   - 🗳️ Election process begins
   - 👑 New leader elected (highest ID)
   - 🔄 System continues normally
```

#### 2. 📊 CAP Theorem Interactive Demo
```bash
1. Click "Run Demo" on "CAP Theorem"
2. Observe automated steps:
   - 🔧 Set strong consistency mode
   - 🌐 Create network partition
   - ⚖️ Consistency vs Availability trade-off
   - 🔗 Heal partition
   - 🔄 Return to eventual consistency
```

#### 3. 🤝 Distributed Consensus Testing
```bash
1. Run "Distributed Consensus" demo
2. Watch Ricart-Agrawala algorithm:
   - 🔒 Distributed lock acquisition
   - 📝 Transaction coordination
   - ✅ ACID property enforcement
   - 🔓 Lock release and replication
```

### 🔬 Manual Testing Scenarios

#### Advanced Leader Election Testing
1. **Multi-Crash Scenario**:
   - Crash Server 1 (leader) → Server 3 becomes leader
   - Crash Server 3 → Server 2 becomes leader  
   - Restart Server 1 → Becomes leader again (highest ID)

2. **Split-Brain Prevention**:
   - Partition the network between servers
   - Observe how system maintains consistency
   - Heal partition and watch reconciliation

#### Concurrency & Locking
1. **Race Condition Testing**:
   - Open 5+ browser tabs
   - Simultaneously add last item in stock to cart
   - Only one should succeed (distributed locking)

2. **Transaction Coordination**:
   - Place multiple orders simultaneously
   - Verify ACID properties maintained
   - Check event sourcing logs for complete audit trail

#### Circuit Breaker Testing
1. **Service Protection**:
   - Overload a server with requests
   - Watch circuit breakers open automatically
   - Observe graceful degradation

#### Vector Clock Verification
1. **Causal Ordering**:
   - Perform operations on different servers
   - Verify vector clock advancement: `[1,0,0] → [1,1,0] → [1,1,1]`
   - Confirm causal relationships maintained

## 📊 System Monitoring

### Real-time Logs

The admin dashboard displays live logs from all servers showing:
- Heartbeat messages between servers
- Leader election events
- Order processing and replication
- Server crashes and recovery

### System Status

Monitor the health of your distributed system:
- Server online/offline status
- Current leader identification
- Order processing statistics
- Inventory levels across warehouses

## 🔧 Configuration

### Backend Environment Variables

Each server can be configured using environment variables:

```bash
PORT=3001                # Server port
SERVER_ID=1             # Unique server identifier
IS_LEADER_INITIALLY=true # Initial leader status
PEERS=http://localhost:3002,http://localhost:3003 # Other servers
```

### Predefined Scripts

Backend includes convenient npm scripts:

```bash
npm run server1  # Start server 1 as leader on port 3001
npm run server2  # Start server 2 as follower on port 3002
npm run server3  # Start server 3 as follower on port 3003
```

## 🛠️ Development Features

### Hot Reload

Both React applications support hot reload for development:
- Admin UI automatically refreshes on code changes
- Client UI updates instantly during development

### Real-time Updates

- WebSocket connections provide live system updates
- Inventory changes reflect immediately across all interfaces
- Server status updates in real-time

### Error Handling

- Graceful degradation when servers are unavailable
- User-friendly error messages
- Automatic retry mechanisms

## 📈 Performance & Scalability

### Load Distribution

- Orders are processed by the leader server
- Read operations can be distributed across followers
- Automatic failover maintains availability

### Caching Strategy

- Client applications cache product data
- Graceful fallback to cached data during network issues
- Smart refresh mechanisms

## 🔍 API Endpoints

### Public Endpoints

- `GET /api/products` - Retrieve all products
- `POST /api/orders` - Place a new order
- `GET /api/system/status` - Get system status

### Internal Endpoints

- `POST /internal/replicate` - Replicate data between servers
- `POST /internal/heartbeat` - Server health monitoring
- `POST /api/servers/:id/crash` - Simulate server crash

## 🚨 Troubleshooting

### Common Issues

**Servers won't start:**
- Ensure ports 3001-3003 are available
- Check Node.js version compatibility

**Leader election not working:**
- Verify PEERS environment variable is correct
- Check network connectivity between servers

**WebSocket connection failed:**
- Ensure backend servers are running
- Check browser console for connection errors

**Orders failing:**
- Verify the leader server is online
- Check for stock availability
- Review server logs for error details

### Debug Mode

Enable detailed logging by setting:
```bash
LOG_LEVEL=debug
```

## � Educational Learning Outcomes

### 🔥 Distributed Systems Mastery
Students and professionals will gain hands-on experience with:

#### **Consensus & Coordination**
- **Leader Election**: Understand Bully Algorithm mechanics and failure scenarios
- **Distributed Locking**: Implement Ricart-Agrawala for mutual exclusion
- **Vector Clocks**: Master causal ordering in distributed events
- **CAP Theorem**: Experience consistency vs availability trade-offs

#### **Fault Tolerance & Reliability**  
- **Circuit Breakers**: Implement service protection patterns
- **Automatic Failover**: Design self-healing distributed systems
- **Data Replication**: Ensure data availability across node failures
- **Event Sourcing**: Build audit trails and recovery mechanisms

#### **Performance & Scalability**
- **Load Distribution**: Balance work across distributed nodes
- **Concurrency Control**: Prevent race conditions in multi-user scenarios
- **Resource Management**: Monitor and optimize distributed system performance
- **Network Partitions**: Handle split-brain scenarios gracefully

### 🏗️ Software Architecture Skills

#### **Modern Web Development**
- **React 18 Features**: Hooks, Context API, Suspense, Error Boundaries
- **Component Design**: Reusable, maintainable UI components
- **State Management**: Local state, global context, and caching strategies
- **Responsive Design**: Mobile-first approach with Tailwind CSS

#### **Backend Engineering**
- **RESTful APIs**: Design scalable HTTP interfaces
- **WebSocket Communication**: Real-time bidirectional data flow
- **Middleware Architecture**: Request processing and error handling
- **Database Design**: Event sourcing and data modeling

#### **DevOps & System Design**
- **Microservices**: Service decomposition and communication patterns
- **Container Orchestration**: Multi-service deployment strategies
- **Monitoring & Observability**: Real-time system health tracking
- **Configuration Management**: Environment-based configuration

### 🎯 Professional Skills Development

#### **Problem-Solving**
- **System Debugging**: Diagnose issues in distributed environments
- **Performance Optimization**: Identify and resolve bottlenecks
- **Failure Analysis**: Root cause analysis in complex systems
- **Design Trade-offs**: Balance consistency, availability, and partition tolerance

#### **Communication & Documentation**
- **Technical Presentation**: Explain complex distributed concepts
- **System Documentation**: Architecture diagrams and API documentation
- **Code Reviews**: Collaborative development practices
- **Knowledge Transfer**: Teaching distributed systems concepts

## � Technical Implementation Details

### 🎯 Distributed Systems Algorithms Implemented

| Algorithm | Purpose | Implementation | File Location |
|-----------|---------|----------------|---------------|
| **Enhanced Bully Algorithm** | Leader Election | Complete implementation with failure detection | `backend/enhanced-server.js` |
| **Ricart-Agrawala** | Distributed Mutual Exclusion | Request-permission-based locking | `backend/distributed-systems/DistributedLockManager.js` |
| **Vector Clocks** | Causal Ordering | Logical timestamp tracking | `backend/distributed-systems/VectorClock.js` |
| **Circuit Breaker** | Fault Isolation | Service protection pattern | `backend/distributed-systems/CircuitBreaker.js` |
| **Event Sourcing** | Audit Trail & Recovery | Complete event store | `backend/distributed-systems/EventStore.js` |

### 💻 Technology Stack

#### Enhanced Backend (Node.js)
- **Express.js 4.18+** - Web application framework
- **Socket.IO 4.7+** - Real-time bidirectional communication
- **Axios 1.6+** - HTTP client for inter-server requests
- **UUID 9.0+** - Unique identifier generation
- **CORS 2.8+** - Cross-origin resource sharing
- **Custom DS Algorithms** - Implemented from scratch

#### Educational Admin UI (React 18)
- **Material-UI (MUI) 5.x** - Google's Material Design components
- **Recharts 2.x** - Composable charting library
- **React Router 6.x** - Declarative routing
- **Socket.IO Client** - Real-time dashboard updates
- **Custom Visualizations** - Network topology, vector clocks

#### Streamlined Client UI (React 18)
- **Tailwind CSS 3.x** - Utility-first CSS framework
- **React Context API** - Global state management
- **React Router 6.x** - Single-page application routing
- **Custom Hooks** - Reusable stateful logic
- **Responsive Design** - Mobile-first approach

### 🏛️ System Architecture Patterns

#### Microservices Architecture
- **Service Discovery** - Peer-to-peer server discovery
- **Load Distribution** - Leader handles writes, followers can handle reads  
- **Independent Scaling** - Each component scales independently
- **Fault Isolation** - Circuit breakers prevent cascading failures

#### Event-Driven Architecture
- **Event Sourcing** - All state changes stored as events
- **Real-time Updates** - WebSocket-based live data streaming
- **Asynchronous Processing** - Non-blocking operation handling
- **Audit Trail** - Complete system history tracking

#### Distributed Data Management
- **Eventual Consistency** - Configurable consistency models
- **Data Replication** - Multi-master replication with conflict resolution
- **Partition Tolerance** - CAP theorem implementation
- **Distributed Transactions** - ACID properties across nodes

## 🎬 Demo Scripts & Automation

### 🚀 Quick Start Scripts

```bash
# Windows (PowerShell)
.\scripts\START_DEMO.bat

# macOS/Linux
./scripts/start_demo.sh
```

### 📋 Professor Demo Checklist

#### **Pre-Demo Setup (2 minutes)**
- [ ] Start all 3 enhanced backend servers
- [ ] Open admin dashboard (http://localhost:3000)
- [ ] Open client UI (http://localhost:3004)  
- [ ] Verify all servers show "Online" status
- [ ] Confirm Server 1 shows as Leader 👑

#### **Demo Script (15-20 minutes)**

**1. System Overview (3 min)**
- Show network topology visualization
- Explain server roles and vector clocks
- Demonstrate real-time metrics

**2. Leader Election (4 min)**
- Run automated Leader Election demo
- Explain Bully Algorithm steps
- Show failover and recovery

**3. CAP Theorem (4 min)**  
- Run CAP Theorem demo
- Create network partition
- Demonstrate consistency vs availability

**4. E-commerce Integration (3 min)**
- Add demo items to cart
- Place order with one-click checkout
- Show distributed locking in action

**5. Fault Tolerance (4 min)**
- Crash multiple servers manually
- Show automatic recovery
- Demonstrate data consistency

**6. Q&A (2-3 min)**
- Use concept explanation dialogs
- Show event sourcing logs
- Discuss real-world applications

## 🔗 Additional Resources

### 📚 Documentation
- **[Professor Demo Guide](docs/PROFESSOR_DEMO_GUIDE.md)** - Detailed presentation script
- **[Architecture Guide](docs/ARCHITECTURE.md)** - System design deep-dive
- **[Distributed Systems Concepts](docs/DISTRIBUTED_SYSTEMS.md)** - Algorithm explanations

### 🎥 Demo Videos & Screenshots
- Network topology visualization in action
- Automated demo scenarios running
- Real-time distributed systems monitoring

### 🔬 Research Applications
This project can be extended for:
- **Blockchain implementations** (consensus mechanisms)
- **IoT device coordination** (distributed edge computing)  
- **Microservices orchestration** (service mesh patterns)
- **Real-time gaming backends** (state synchronization)

## 🤝 Contributing & Extending

### 🔧 Enhancement Ideas
- **Raft Consensus Algorithm** implementation
- **Byzantine Fault Tolerance** for malicious node handling
- **Distributed Hash Tables** for data partitioning
- **Gossip Protocols** for efficient information dissemination

### 🎓 Academic Extensions
- Add performance benchmarking suite
- Implement additional consistency models
- Create automated testing scenarios  
- Build deployment automation (Docker/Kubernetes)

## 📝 License & Usage

**Educational Open Source Project**

This project is designed for:
- 🎓 **Academic Institutions** - Computer Science courses, distributed systems labs
- 👨‍💼 **Professional Training** - Enterprise architecture, system design interviews
- 🔬 **Research & Development** - Distributed systems prototyping and experimentation
- 🎯 **Self-Learning** - Hands-on distributed systems education

## 🏆 Achievements Unlocked

Upon completing this project, you will have implemented:

✅ **10+ Distributed Systems Algorithms**  
✅ **Real-time Visual Monitoring Dashboard**  
✅ **Production-Ready Fault Tolerance**  
✅ **Educational Interactive Demos**  
✅ **Comprehensive System Architecture**  
✅ **Modern Full-Stack Application**  

---

**🎯 Perfect for Academic Presentations | 🔬 Research-Grade Implementation | 🎓 Educational Excellence**

*Built with ❤️ to make distributed systems accessible, visual, and engaging for students and professionals worldwide.*