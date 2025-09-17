import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProduct } from '../hooks/useApi';
import { useCart } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { product, loading, error, refreshProduct } = useProduct(id);
  const { addToCart, isInCart, getItemQuantity, updateQuantity } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const formatCurrency = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Out of Stock', class: 'text-red-600', bgClass: 'bg-red-100' };
    if (stock <= 5) return { text: `Only ${stock} left!`, class: 'text-yellow-600', bgClass: 'bg-yellow-100' };
    return { text: 'In Stock', class: 'text-green-600', bgClass: 'bg-green-100' };
  };

  const handleAddToCart = () => {
    if (product && product.totalStock > 0) {
      addToCart(product, quantity);
    }
  };

  const handleBuyNow = () => {
    if (product && product.totalStock > 0) {
      addToCart(product, quantity);
      navigate('/checkout');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <i className="fas fa-exclamation-triangle text-red-600 text-xl"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-4">{error || 'The product you are looking for does not exist.'}</p>
          <div className="space-x-2">
            <button onClick={() => navigate('/')} className="btn-primary">
              <i className="fas fa-home mr-2"></i>
              Go Home
            </button>
            <button onClick={refreshProduct} className="btn-secondary">
              <i className="fas fa-redo mr-2"></i>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stockStatus = getStockStatus(product.totalStock);
  const inCart = isInCart(product.id);
  const cartQuantity = getItemQuantity(product.id);

  // Mock additional images (in real app, these would come from the product data)
  const images = [
    product.imageUrl,
    product.imageUrl, // Would be different angles/views
    product.imageUrl,
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm text-gray-600">
        <button onClick={() => navigate('/')} className="hover:text-primary-600">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="hover:text-primary-600 cursor-pointer">{product.category}</span>
        <span className="mx-2">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Thumbnail Images */}
          <div className="flex space-x-2">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${
                  selectedImage === index ? 'border-primary-600' : 'border-gray-200'
                }`}
              >
                <img
                  src={image}
                  alt={`${product.name} view ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Information */}
        <div className="space-y-6">
          {/* Brand and Name */}
          <div>
            <p className="text-sm text-gray-500 mb-1">{product.brand}</p>
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-2">
            <div className="flex text-yellow-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <i key={star} className="fas fa-star"></i>
              ))}
            </div>
            <span className="text-gray-600">(4.5)</span>
            <span className="text-gray-400">|</span>
            <span className="text-sm text-gray-600">127 reviews</span>
          </div>

          {/* Price */}
          <div className="text-3xl font-bold text-gray-900">
            {formatCurrency(product.price)}
          </div>

          {/* Stock Status */}
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${stockStatus.bgClass} ${stockStatus.class}`}>
            <i className={`fas ${product.totalStock > 0 ? 'fa-check-circle' : 'fa-times-circle'} mr-2`}></i>
            {stockStatus.text}
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          {/* Product Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Product Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">SKU:</span>
                <span className="ml-2 font-medium">{product.sku}</span>
              </div>
              <div>
                <span className="text-gray-500">Category:</span>
                <span className="ml-2 font-medium">{product.category}</span>
              </div>
              <div>
                <span className="text-gray-500">Brand:</span>
                <span className="ml-2 font-medium">{product.brand}</span>
              </div>
              <div>
                <span className="text-gray-500">Stock:</span>
                <span className="ml-2 font-medium">{product.totalStock} units</span>
              </div>
            </div>
          </div>

          {/* Warehouse Stock Breakdown */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Stock by Location</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">West Coast Warehouse</span>
                <span className="text-sm font-medium">{product.stock?.warehouse1 || 0} units</span>
              </div>
              <div className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">East Coast Warehouse</span>
                <span className="text-sm font-medium">{product.stock?.warehouse2 || 0} units</span>
              </div>
              <div className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">Central Warehouse</span>
                <span className="text-sm font-medium">{product.stock?.warehouse3 || 0} units</span>
              </div>
            </div>
          </div>

          {/* Quantity and Add to Cart */}
          <div className="space-y-4">
            {product.totalStock > 0 && (
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Quantity:</label>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-gray-600 hover:text-gray-800"
                  >
                    <i className="fas fa-minus"></i>
                  </button>
                  <span className="px-4 py-2 border-x border-gray-300 min-w-[60px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.totalStock, quantity + 1))}
                    className="px-3 py-2 text-gray-600 hover:text-gray-800"
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  Max: {product.totalStock}
                </span>
              </div>
            )}

            <div className="flex space-x-4">
              <button
                onClick={handleAddToCart}
                disabled={product.totalStock === 0}
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-colors ${
                  product.totalStock === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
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
                    Update Cart ({cartQuantity})
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <i className="fas fa-shopping-cart mr-2"></i>
                    Add to Cart
                  </span>
                )}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.totalStock === 0}
                className={`py-3 px-6 rounded-lg font-medium border transition-colors ${
                  product.totalStock === 0
                    ? 'border-gray-300 text-gray-500 cursor-not-allowed'
                    : 'border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white'
                }`}
              >
                Buy Now
              </button>
            </div>

            {inCart && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-green-800 text-sm">
                  <i className="fas fa-check-circle mr-2"></i>
                  This item is already in your cart ({cartQuantity} units)
                </p>
              </div>
            )}
          </div>

          {/* Additional Actions */}
          <div className="flex space-x-4">
            <button className="flex items-center text-gray-600 hover:text-red-500 transition-colors">
              <i className="far fa-heart mr-2"></i>
              Add to Wishlist
            </button>
            <button className="flex items-center text-gray-600 hover:text-primary-600 transition-colors">
              <i className="fas fa-share-alt mr-2"></i>
              Share
            </button>
          </div>
        </div>
      </div>

      {/* Additional Information Tabs */}
      <div className="mt-16 border-t pt-16">
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Features & Specifications</h2>
            <div className="prose prose-gray max-w-none">
              <p>
                Experience cutting-edge technology with this premium {product.category.toLowerCase()}. 
                Built with the latest innovations and designed for professionals who demand the best performance.
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4">
                <li>✓ Premium build quality</li>
                <li>✓ Latest technology</li>
                <li>✓ Energy efficient</li>
                <li>✓ Professional grade</li>
                <li>✓ Warranty included</li>
                <li>✓ Fast shipping</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;