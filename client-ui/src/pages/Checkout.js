import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useOrder } from '../hooks/useApi';

const Checkout = () => {
  const { cart, getTotalPrice, clearCart, addToCart } = useCart();
  const { createOrder, loading, error } = useOrder();
  const navigate = useNavigate();

  const [orderStatus, setOrderStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatCurrency = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    setOrderStatus(null);

    try {
      // Validate cart is not empty
      if (cart.items.length === 0) {
        throw new Error('Your cart is empty');
      }

      // Prepare simplified order data
      const orderData = {
        items: cart.items.map(item => ({
          productId: item.id,
          quantity: item.quantity
        })),
        customerId: `customer_${Date.now()}`, // Generate simple customer ID
        customerInfo: {
          name: 'Demo Customer',
          email: 'demo@example.com',
          phone: '+1-555-0123',
        },
        shippingAddress: {
          address: '123 Demo Street',
          city: 'Demo City',
          state: 'Demo State',
          zipCode: '12345',
          country: 'US',
        },
        orderNotes: 'Demo order for distributed systems testing',
      };

      // Create the order
      const newOrder = await createOrder(orderData);
      
      // Clear the cart
      clearCart();
      
      setOrderStatus({
        type: 'success',
        message: 'Order placed successfully!',
        orderId: newOrder.id
      });

      // Redirect to success page after a short delay
      setTimeout(() => {
        navigate('/', { 
          state: { 
            message: `Order ${newOrder.id} placed successfully! Thank you for your purchase.` 
          }
        });
      }, 3000);

    } catch (err) {
      setOrderStatus({
        type: 'error',
        message: err.message || 'Failed to place order. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addDemoItems = () => {
    const demoProducts = [
      {
        id: 1,
        name: "MacBook Pro 16-inch",
        price: 2999.99,
        image: "https://via.placeholder.com/400x300/007ACC/FFFFFF?text=MacBook+Pro",
        imageUrl: "https://via.placeholder.com/400x300/007ACC/FFFFFF?text=MacBook+Pro",
        category: "Laptops",
        brand: "Apple",
        totalStock: 10
      },
      {
        id: 2,
        name: "Dell XPS 13",
        price: 1299.99,
        image: "https://via.placeholder.com/400x300/FF6B35/FFFFFF?text=Dell+XPS+13",
        imageUrl: "https://via.placeholder.com/400x300/FF6B35/FFFFFF?text=Dell+XPS+13",
        category: "Laptops",
        brand: "Dell",
        totalStock: 8
      }
    ];

    demoProducts.forEach(product => {
      addToCart(product, 1);
    });
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-16">
          <div className="bg-yellow-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            <i className="fas fa-exclamation-triangle text-yellow-600 text-3xl"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Cart is Empty</h2>
          <p className="text-gray-600 mb-8">
            You need to add items to your cart before checking out.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Continue Shopping
            </button>
            
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-2">🎯 Demo Mode - Quick Test:</p>
              <button
                onClick={addDemoItems}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                <i className="fas fa-plus mr-2"></i>
                Add Demo Items to Cart
              </button>
              <p className="text-xs text-gray-400 mt-2">
                This will add sample products for testing the checkout process
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">🛒 Quick Checkout</h1>

      {orderStatus && (
        <div className={`mb-6 p-4 rounded-lg ${
          orderStatus.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          <div className={`flex items-center ${
            orderStatus.type === 'success' ? 'text-green-800' : 'text-red-800'
          }`}>
            <i className={`fas ${
              orderStatus.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'
            } mr-2`}></i>
            {orderStatus.message}
          </div>
          {orderStatus.type === 'success' && orderStatus.orderId && (
            <p className="text-green-700 text-sm mt-2">
              Order ID: {orderStatus.orderId}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Demo Information */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              🎯 Demo Checkout
            </h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center text-blue-800">
                <i className="fas fa-info-circle mr-2"></i>
                <span className="text-sm">
                  This is a demo system for distributed systems testing. 
                  Click "Place Order" to proceed directly without forms.
                </span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="border-b pb-4">
                <h3 className="font-medium text-gray-900 mb-2">📋 Customer Information</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <div><strong>Name:</strong> Demo Customer</div>
                  <div><strong>Email:</strong> demo@example.com</div>
                  <div><strong>Phone:</strong> +1-555-0123</div>
                </div>
              </div>
              
              <div className="border-b pb-4">
                <h3 className="font-medium text-gray-900 mb-2">🚚 Shipping Address</h3>
                <div className="text-sm text-gray-600">
                  123 Demo Street<br />
                  Demo City, Demo State 12345<br />
                  United States
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">💳 Payment Method</h3>
                <div className="flex items-center text-sm text-gray-600">
                  <i className="fas fa-credit-card mr-2"></i>
                  Demo Payment (Distributed Systems Testing)
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">🎯 What happens when you place this order?</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Distributed locking prevents race conditions</li>
                <li>Vector clocks track event causality</li>
                <li>Event sourcing records all changes</li>
                <li>Data replicates across all server nodes</li>
                <li>Circuit breakers handle any failures</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="space-y-6">
          {/* Cart Items */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">📦 Order Items</h2>
            <div className="space-y-4">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4">
                  <img
                    src={item.image || item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-grow">
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatCurrency(item.price * item.quantity)}</div>
                    <div className="text-sm text-gray-500">{formatCurrency(item.price)} each</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown & Checkout */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">💰 Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting || loading}
              className={`w-full mt-6 py-4 px-4 rounded-lg font-medium transition-colors text-lg ${
                isSubmitting || loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700'
              } text-white`}
            >
              {isSubmitting || loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing Order...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <i className="fas fa-rocket mr-2"></i>
                  🚀 Place Order - {formatCurrency(total)}
                </span>
              )}
            </button>

            <div className="mt-4 text-center text-xs text-gray-500">
              <i className="fas fa-shield-alt mr-1"></i>
              Demo system - showcasing distributed systems concepts
            </div>

            <button
              onClick={() => navigate('/cart')}
              className="w-full mt-3 py-2 px-4 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;