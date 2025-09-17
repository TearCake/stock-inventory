# 🏪 Distributed Stock Inventory Management System

A comprehensive full-stack application demonstrating distributed systems concepts with real-time inventory management. The system consists of three interconnected components: a distributed Node.js backend, a React admin dashboard (Mission Control), and a modern e-commerce storefront.

## 🎯 System Overview

This project showcases advanced distributed systems concepts including:

- **Leader Election** using the Bully Algorithm
- **Data Replication** across multiple server instances
- **Fault Tolerance** with automatic failover and recovery
- **Concurrency Control** using pessimistic locking
- **Real-time Communication** via WebSockets
- **Microservices Architecture** with independent scaling

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client UI     │    │   Admin UI      │    │   Backend       │
│  (React +       │    │  (React +       │    │  (Node.js +     │
│  Tailwind)      │    │   Material-UI)  │    │   Express)      │
│                 │    │                 │    │                 │
│  Port: 3004     │    │  Port: 3000     │    │  Ports: 3001-3  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Distributed    │
                    │  Backend Cluster│
                    │                 │
                    │  Server 1: 3001 │
                    │  Server 2: 3002 │
                    │  Server 3: 3003 │
                    └─────────────────┘
```

## 📁 Project Structure

```
stock-inventory/
├── backend/                 # Distributed Node.js backend
│   ├── server.js           # Main server with distributed logic
│   ├── package.json        # Dependencies and scripts
│   └── .env.example        # Environment configuration template
├── admin-ui/               # React admin dashboard
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Dashboard, Products, Orders pages
│   │   ├── services/       # API and WebSocket services
│   │   └── hooks/          # Custom React hooks
│   └── package.json
├── client-ui/              # React e-commerce storefront
│   ├── src/
│   │   ├── components/     # Product cards, header, footer
│   │   ├── pages/          # Product listing, detail, cart, checkout
│   │   ├── context/        # Shopping cart context
│   │   └── services/       # API integration
│   └── package.json
├── shared/                 # Shared data and utilities
│   └── mockData.js         # Product data and helper functions
└── README.md              # This file
```

## 🚀 Quick Start Guide

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **PowerShell** (Windows) or **Terminal** (macOS/Linux)

### 1. Install Dependencies

Open 4 separate terminal windows and navigate to the project root. Then run:

```bash
# Terminal 1: Backend
cd backend
npm install

# Terminal 2: Admin UI
cd admin-ui
npm install

# Terminal 3: Client UI
cd client-ui
npm install
```

### 2. Start the Backend Servers

In separate terminals, start 3 backend instances:

```bash
# Terminal 1: Server 1 (Leader)
cd backend
npm run server1

# Terminal 2: Server 2 (Follower)
cd backend
npm run server2

# Terminal 3: Server 3 (Follower)
cd backend
npm run server3
```

You should see each server start with logs indicating their role and peer connections.

### 3. Start the Frontend Applications

```bash
# Terminal 4: Admin UI (Mission Control)
cd admin-ui
npm start
# Opens at http://localhost:3000

# Terminal 5: Client UI (Storefront)
cd client-ui
npm start
# Opens at http://localhost:3004
```

## 🎮 How to Use the System

### Admin Dashboard (Mission Control) - http://localhost:3000

The admin dashboard provides real-time monitoring and control:

**Dashboard Page:**
- View system status of all server instances
- Monitor real-time logs from all servers
- Simulate server crashes for testing fault tolerance
- View system metrics and performance charts

**Products Page:**
- Browse all products with current stock levels
- See inventory across different warehouses
- Real-time stock updates as orders are processed

**Orders Page:**
- Create test orders to simulate customer purchases
- Monitor order processing and replication
- Test concurrency control by placing simultaneous orders

### Client Storefront - http://localhost:3004

A modern e-commerce interface:

**Product Catalog:**
- Browse products with real-time stock information
- Filter by category and search functionality
- Clear stock status indicators (In Stock, Low Stock, Out of Stock)

**Product Details:**
- Detailed product information
- Stock breakdown by warehouse location
- Add to cart functionality with stock validation

**Shopping Cart:**
- Manage cart items with quantity controls
- Real-time price calculations
- Free shipping threshold display

**Checkout Process:**
- Complete order form with customer details
- Order submission to distributed backend
- Real-time inventory updates

## 🧪 Testing Distributed Systems Features

### 1. Leader Election

1. Start all 3 backend servers
2. Open the admin dashboard
3. Crash the current leader using the "Simulate Crash" button
4. Watch the remaining servers elect a new leader
5. Observe logs showing the Bully Algorithm in action

### 2. Data Replication

1. Place an order through the client UI
2. Watch the admin dashboard logs show replication to all followers
3. Verify stock updates appear on all server instances

### 3. Concurrency Control

1. Open multiple browser tabs with the client UI
2. Add the same product to cart simultaneously
3. Try to checkout at the same time
4. Observe how the system handles concurrent order processing

### 4. Fault Tolerance

1. Start with all servers running
2. Crash one or more servers
3. Continue placing orders
4. Watch automatic recovery when servers restart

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

## 🎯 Key Learning Outcomes

This project demonstrates:

1. **Distributed Systems Concepts**
   - Leader election algorithms
   - Data replication strategies
   - Fault tolerance mechanisms

2. **Real-time Communication**
   - WebSocket implementation
   - Event-driven architecture
   - Live data synchronization

3. **Modern Web Development**
   - React with hooks and context
   - Material-UI and Tailwind CSS
   - RESTful API design

4. **System Architecture**
   - Microservices patterns
   - Separation of concerns
   - Scalable application design

## 📚 Technologies Used

### Backend
- **Node.js** & **Express.js** - Server framework
- **Socket.io** - Real-time communication
- **Axios** - HTTP client for inter-server communication

### Admin UI
- **React 18** - Frontend framework
- **Material-UI (MUI)** - Component library
- **Recharts** - Data visualization
- **React Router** - Navigation

### Client UI
- **React 18** - Frontend framework
- **Tailwind CSS** - Utility-first styling
- **React Context API** - State management
- **React Router** - Navigation

## 🤝 Contributing

This is a demonstration project showcasing distributed systems concepts. Feel free to:

1. Fork the repository
2. Experiment with different configurations
3. Add new features or improvements
4. Test additional distributed systems scenarios

## 📝 License

This project is created for educational purposes and demonstrates distributed systems concepts in a modern web application context.

---

**Built with ❤️ to demonstrate the power of distributed systems and modern web technologies.**