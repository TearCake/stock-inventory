import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart, isInCart, getItemQuantity } = useCart();

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Out of Stock', class: 'badge-error' };
    if (stock <= 5) return { text: `Only ${stock} left!`, class: 'badge-warning' };
    return { text: 'In Stock', class: 'badge-success' };
  };

  const formatCurrency = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (product.totalStock > 0) {
      addToCart(product, 1);
    }
  };

  const stockStatus = getStockStatus(product.totalStock);
  const inCart = isInCart(product.id);
  const cartQuantity = getItemQuantity(product.id);

  return (
    <div className="card card-hover group">
      <Link to={`/product/${product.id}`} className="block">
        {/* Product Image */}
        <div className="relative overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Stock Status Badge */}
          <div className="absolute top-3 left-3">
            <span className={`${stockStatus.class} text-xs font-medium`}>
              {stockStatus.text}
            </span>
          </div>

          {/* Wishlist Button */}
          <button className="absolute top-3 right-3 bg-white/80 hover:bg-white p-2 rounded-full transition-colors duration-200 opacity-0 group-hover:opacity-100">
            <i className="far fa-heart text-gray-600 hover:text-red-500"></i>
          </button>
        </div>

        {/* Product Info */}
        <div className="p-4">
          {/* Brand */}
          <p className="text-sm text-gray-500 mb-1">{product.brand}</p>
          
          {/* Product Name */}
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>
          
          {/* Category */}
          <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full mb-2">
            {product.category}
          </span>
          
          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold text-gray-900">
              {formatCurrency(product.price)}
            </span>
            
            {/* Rating (mock) */}
            <div className="flex items-center space-x-1">
              <div className="flex text-yellow-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="fas fa-star text-xs"></i>
                ))}
              </div>
              <span className="text-xs text-gray-500">(4.5)</span>
            </div>
          </div>
          
          {/* Stock Info */}
          <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
            <span>Stock: {product.totalStock} units</span>
            <span>SKU: {product.sku}</span>
          </div>
        </div>
      </Link>

      {/* Add to Cart Button */}
      <div className="p-4 pt-0">
        <button
          onClick={handleAddToCart}
          disabled={product.totalStock === 0}
          className={`w-full py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
            product.totalStock === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : inCart
                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                : 'bg-primary-600 text-white hover:bg-primary-700 hover:shadow-lg'
          }`}
        >
          {product.totalStock === 0 ? (
            <span className="flex items-center justify-center">
              <i className="fas fa-ban mr-2"></i>
              Out of Stock
            </span>
          ) : inCart ? (
            <span className="flex items-center justify-center">
              <i className="fas fa-check mr-2"></i>
              In Cart ({cartQuantity})
            </span>
          ) : (
            <span className="flex items-center justify-center">
              <i className="fas fa-shopping-cart mr-2"></i>
              Add to Cart
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;