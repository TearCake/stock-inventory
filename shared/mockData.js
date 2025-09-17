/**
 * Mock data for the distributed stock inventory management system
 * This data is shared across all components (backend, admin-ui, client-ui)
 */

const mockProducts = [
  {
    id: 1,
    name: "MacBook Pro 16-inch",
    description: "Apple MacBook Pro with M2 Max chip, 32GB RAM, 1TB SSD",
    price: 2999.99,
    category: "Laptops",
    imageUrl: "https://via.placeholder.com/400x300/007ACC/FFFFFF?text=MacBook+Pro",
    stock: {
      warehouse1: 5,
      warehouse2: 3,
      warehouse3: 7
    },
    totalStock: 15,
    sku: "MBP-16-M2MAX-32-1TB",
    brand: "Apple"
  },
  {
    id: 2,
    name: "Dell XPS 13",
    description: "Dell XPS 13 laptop with Intel i7, 16GB RAM, 512GB SSD",
    price: 1299.99,
    category: "Laptops",
    imageUrl: "https://via.placeholder.com/400x300/FF6B35/FFFFFF?text=Dell+XPS+13",
    stock: {
      warehouse1: 8,
      warehouse2: 2,
      warehouse3: 5
    },
    totalStock: 15,
    sku: "DELL-XPS13-I7-16-512",
    brand: "Dell"
  },
  {
    id: 3,
    name: "iPhone 15 Pro",
    description: "Apple iPhone 15 Pro with A17 Pro chip, 256GB storage",
    price: 1199.99,
    category: "Smartphones",
    imageUrl: "https://via.placeholder.com/400x300/000000/FFFFFF?text=iPhone+15+Pro",
    stock: {
      warehouse1: 12,
      warehouse2: 8,
      warehouse3: 10
    },
    totalStock: 30,
    sku: "IP15P-256-TITANIUM",
    brand: "Apple"
  },
  {
    id: 4,
    name: "Samsung Galaxy S24 Ultra",
    description: "Samsung Galaxy S24 Ultra with 512GB storage and S Pen",
    price: 1299.99,
    category: "Smartphones",
    imageUrl: "https://via.placeholder.com/400x300/1f1f1f/FFFFFF?text=Galaxy+S24+Ultra",
    stock: {
      warehouse1: 6,
      warehouse2: 4,
      warehouse3: 8
    },
    totalStock: 18,
    sku: "SGS24U-512-BLACK",
    brand: "Samsung"
  },
  {
    id: 5,
    name: "Sony WH-1000XM5",
    description: "Sony Wireless Noise Canceling Headphones",
    price: 399.99,
    category: "Audio",
    imageUrl: "https://via.placeholder.com/400x300/4A90E2/FFFFFF?text=Sony+WH-1000XM5",
    stock: {
      warehouse1: 15,
      warehouse2: 12,
      warehouse3: 18
    },
    totalStock: 45,
    sku: "SONY-WH1000XM5-BLACK",
    brand: "Sony"
  },
  {
    id: 6,
    name: "AirPods Pro (3rd Gen)",
    description: "Apple AirPods Pro with Active Noise Cancellation",
    price: 249.99,
    category: "Audio",
    imageUrl: "https://via.placeholder.com/400x300/F5A623/FFFFFF?text=AirPods+Pro",
    stock: {
      warehouse1: 20,
      warehouse2: 15,
      warehouse3: 25
    },
    totalStock: 60,
    sku: "APP-3GEN-WHITE",
    brand: "Apple"
  },
  {
    id: 7,
    name: "iPad Air 11-inch",
    description: "Apple iPad Air with M2 chip and 256GB storage",
    price: 799.99,
    category: "Tablets",
    imageUrl: "https://via.placeholder.com/400x300/BD10E0/FFFFFF?text=iPad+Air",
    stock: {
      warehouse1: 10,
      warehouse2: 7,
      warehouse3: 13
    },
    totalStock: 30,
    sku: "IPAD-AIR-M2-256",
    brand: "Apple"
  },
  {
    id: 8,
    name: "Microsoft Surface Pro 9",
    description: "Microsoft Surface Pro 9 with Intel i7 and Type Cover",
    price: 1599.99,
    category: "Tablets",
    imageUrl: "https://via.placeholder.com/400x300/00BCF2/FFFFFF?text=Surface+Pro+9",
    stock: {
      warehouse1: 4,
      warehouse2: 6,
      warehouse3: 5
    },
    totalStock: 15,
    sku: "MSP9-I7-512-PLATINUM",
    brand: "Microsoft"
  },
  {
    id: 9,
    name: "NVIDIA RTX 4080",
    description: "NVIDIA GeForce RTX 4080 Graphics Card",
    price: 1199.99,
    category: "Graphics Cards",
    imageUrl: "https://via.placeholder.com/400x300/76B900/FFFFFF?text=RTX+4080",
    stock: {
      warehouse1: 3,
      warehouse2: 2,
      warehouse3: 4
    },
    totalStock: 9,
    sku: "RTX4080-16GB-FE",
    brand: "NVIDIA"
  },
  {
    id: 10,
    name: "AMD Ryzen 9 7950X",
    description: "AMD Ryzen 9 7950X 16-Core Desktop Processor",
    price: 699.99,
    category: "Processors",
    imageUrl: "https://via.placeholder.com/400x300/ED1C24/FFFFFF?text=Ryzen+9+7950X",
    stock: {
      warehouse1: 8,
      warehouse2: 5,
      warehouse3: 7
    },
    totalStock: 20,
    sku: "AMD-R9-7950X",
    brand: "AMD"
  },
  {
    id: 11,
    name: "Samsung 49-inch Odyssey G9",
    description: "Samsung 49-inch Curved Gaming Monitor, 240Hz, 1ms",
    price: 1299.99,
    category: "Monitors",
    imageUrl: "https://via.placeholder.com/400x300/1f1f1f/FFFFFF?text=Odyssey+G9",
    stock: {
      warehouse1: 2,
      warehouse2: 3,
      warehouse3: 2
    },
    totalStock: 7,
    sku: "SAM-ODY-G9-49",
    brand: "Samsung"
  },
  {
    id: 12,
    name: "Logitech MX Master 3S",
    description: "Logitech MX Master 3S Wireless Mouse",
    price: 99.99,
    category: "Accessories",
    imageUrl: "https://via.placeholder.com/400x300/00B8D4/FFFFFF?text=MX+Master+3S",
    stock: {
      warehouse1: 25,
      warehouse2: 20,
      warehouse3: 30
    },
    totalStock: 75,
    sku: "LOG-MXM3S-GRAPHITE",
    brand: "Logitech"
  }
];

// Initial system configuration
const systemConfig = {
  warehouses: [
    { id: 1, name: "West Coast Warehouse", location: "San Francisco, CA" },
    { id: 2, name: "East Coast Warehouse", location: "New York, NY" },
    { id: 3, name: "Central Warehouse", location: "Chicago, IL" }
  ],
  orderStatuses: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
  categories: ['Laptops', 'Smartphones', 'Audio', 'Tablets', 'Graphics Cards', 'Processors', 'Monitors', 'Accessories']
};

// Helper functions for data manipulation
const dataHelpers = {
  /**
   * Calculate total stock across all warehouses for a product
   */
  calculateTotalStock: (product) => {
    return Object.values(product.stock).reduce((total, stock) => total + stock, 0);
  },

  /**
   * Get products by category
   */
  getProductsByCategory: (category) => {
    return mockProducts.filter(product => product.category === category);
  },

  /**
   * Get product by ID
   */
  getProductById: (id) => {
    return mockProducts.find(product => product.id === parseInt(id));
  },

  /**
   * Update product stock in a specific warehouse
   */
  updateProductStock: (productId, warehouseKey, newStock) => {
    const product = dataHelpers.getProductById(productId);
    if (product) {
      product.stock[warehouseKey] = newStock;
      product.totalStock = dataHelpers.calculateTotalStock(product);
      return product;
    }
    return null;
  },

  /**
   * Check if product has sufficient stock
   */
  hasStock: (productId, quantity) => {
    const product = dataHelpers.getProductById(productId);
    return product && product.totalStock >= quantity;
  },

  /**
   * Generate a mock order
   */
  generateMockOrder: (items, customerId = 'customer123') => {
    return {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      customerId,
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: dataHelpers.getProductById(item.productId)?.price || 0
      })),
      status: 'pending',
      totalAmount: items.reduce((total, item) => {
        const product = dataHelpers.getProductById(item.productId);
        return total + (product ? product.price * item.quantity : 0);
      }, 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
};

module.exports = {
  mockProducts,
  systemConfig,
  dataHelpers
};