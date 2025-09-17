# 🚀 Quick Start Guide for Windows

## Prerequisites

1. **Node.js** (v16 or higher) - Download from https://nodejs.org/
2. **PowerShell** or **Command Prompt**

## 🔧 Installation

### Option 1: Automatic Installation (Recommended)
Double-click `install-dependencies.bat` to automatically install all dependencies.

### Option 2: Manual Installation
Open PowerShell/Command Prompt and run:

```powershell
# Backend
cd backend
npm install

# Admin UI
cd ..\admin-ui
npm install

# Client UI
cd ..\client-ui
npm install
```

## 🎯 Starting the System

### Option 1: Using Batch Scripts (Recommended)
1. Double-click `start-server1.bat` (Leader server)
2. Double-click `start-server2.bat` (Follower server)
3. Double-click `start-server3.bat` (Follower server)
4. Double-click `start-admin-ui.bat` (Mission Control)
5. Double-click `start-client-ui.bat` (Storefront)

### Option 2: Manual Startup
Open 5 separate PowerShell windows and run:

```powershell
# Window 1: Backend Server 1
cd backend
$env:PORT=3001; $env:SERVER_ID=1; $env:IS_LEADER_INITIALLY="true"; $env:PEERS="http://localhost:3002,http://localhost:3003"; npm start

# Window 2: Backend Server 2
cd backend
$env:PORT=3002; $env:SERVER_ID=2; $env:IS_LEADER_INITIALLY="false"; $env:PEERS="http://localhost:3001,http://localhost:3003"; npm start

# Window 3: Backend Server 3
cd backend
$env:PORT=3003; $env:SERVER_ID=3; $env:IS_LEADER_INITIALLY="false"; $env:PEERS="http://localhost:3001,http://localhost:3002"; npm start

# Window 4: Admin UI
cd admin-ui
npm start

# Window 5: Client UI
cd client-ui
$env:PORT=3004; npm start
```

## 🌐 Access Points

- **Admin Dashboard (Mission Control)**: http://localhost:3000
- **Client Storefront**: http://localhost:3004
- **Backend API**: http://localhost:3001, 3002, 3003

## 🧪 Testing the System

1. **View System Status**: Open the admin dashboard to see all servers
2. **Place Orders**: Use the client storefront to add items and checkout
3. **Monitor Real-time**: Watch logs in the admin dashboard
4. **Test Fault Tolerance**: Crash servers using the admin dashboard
5. **Observe Leader Election**: Watch automatic failover in action

## 🔍 Troubleshooting

### PowerShell Execution Policy Error
If you get an execution policy error, run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Port Already in Use
- Make sure ports 3000, 3001, 3002, 3003, 3004 are available
- Close any applications using these ports

### Node.js Not Found
- Ensure Node.js is installed and in your PATH
- Restart your terminal after installation

### npm Command Not Recognized
- Restart your computer after installing Node.js
- Verify installation: `node --version` and `npm --version`

## 🎯 What to Expect

1. **Backend Servers**: You'll see console logs showing heartbeat messages, leader election, and order processing
2. **Admin Dashboard**: Real-time system monitoring with live logs and server status
3. **Client Storefront**: Modern e-commerce interface with real-time inventory

## 📊 Key Features to Test

- **Product Browsing**: Filter and search products
- **Shopping Cart**: Add/remove items with persistent storage
- **Order Processing**: Complete checkout flow
- **Real-time Updates**: Stock changes reflect immediately
- **Server Crashes**: Simulate failures and watch recovery
- **Leader Election**: Observe distributed consensus in action

Enjoy exploring the distributed stock inventory system! 🎉