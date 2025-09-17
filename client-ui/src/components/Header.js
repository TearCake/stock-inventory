import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { getItemCount } = useCart();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cartItemCount = getItemCount();

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-gradient-primary p-2 rounded-lg">
              <i className="fas fa-microchip text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold text-gradient">TechStore</span>
          </Link>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Products
            </Link>
            <a 
              href="#categories" 
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Categories
            </a>
            <a 
              href="#about" 
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              About
            </a>
            <a 
              href="#contact" 
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Contact
            </a>
          </nav>

          {/* Cart and Actions */}
          <div className="flex items-center space-x-4">
            {/* Search Icon */}
            <button className="text-gray-600 hover:text-primary-600 transition-colors">
              <i className="fas fa-search text-lg"></i>
            </button>

            {/* User Icon */}
            <button className="text-gray-600 hover:text-primary-600 transition-colors">
              <i className="fas fa-user text-lg"></i>
            </button>

            {/* Cart Button */}
            <button
              onClick={() => navigate('/cart')}
              className="relative text-gray-600 hover:text-primary-600 transition-colors"
            >
              <i className="fas fa-shopping-cart text-lg"></i>
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount > 9 ? '9+' : cartItemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-gray-600 hover:text-primary-600 transition-colors"
            >
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`}></i>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-4">
              <Link 
                to="/" 
                className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </Link>
              <a 
                href="#categories" 
                className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Categories
              </a>
              <a 
                href="#about" 
                className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </a>
              <a 
                href="#contact" 
                className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;