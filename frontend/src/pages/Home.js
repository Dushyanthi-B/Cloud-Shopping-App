import React, { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import Chatbot from '../components/Chatbot';
import Footer from '../components/Footer';
import axios from 'axios';
import './Home.css';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { addToCart, cartItems } = useCart();
  const { currentUser } = useAuth();

  // Slideshow images - you can replace these with your actual images
  const slideshowImages = [
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop',
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=600&fit=crop',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=600&fit=crop',
    'https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=1200&h=600&fit=crop',
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, selectedCategory, priceRange]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-advance slideshow
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideshowImages.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [slideshowImages.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slideshowImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slideshowImages.length) % slideshowImages.length);
  };

  const fetchProducts = async () => {
    try {
      console.log('Fetching products from:', `${API_URL}/api/products`);
      const response = await axios.get(`${API_URL}/api/products`);
      console.log('Products received:', response.data);
      
      if (response.data && response.data.length > 0) {
        setProducts(response.data);
        setFilteredProducts(response.data);
        
        // Extract unique categories
        const uniqueCategories = [...new Set(response.data.map(p => p.category))];
        setCategories(uniqueCategories);
        console.log('Categories found:', uniqueCategories);
      } else {
        console.warn('No products received from API');
        setProducts([]);
        setFilteredProducts([]);
        setCategories([]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      console.error('API URL:', API_URL);
      setProducts([]);
      setFilteredProducts([]);
      setCategories([]);
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (priceRange.min) {
      filtered = filtered.filter(p => p.price >= parseFloat(priceRange.min));
    }

    if (priceRange.max) {
      filtered = filtered.filter(p => p.price <= parseFloat(priceRange.max));
    }

    setFilteredProducts(filtered);
  };

  // Group products by category
  const groupProductsByCategory = (productsList) => {
    const grouped = {};
    productsList.forEach(product => {
      const category = product.category || 'Uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(product);
    });
    return grouped;
  };

  const handleAddToCart = (product) => {
    // Check if user is logged in
    if (!currentUser) {
      alert('⚠️ Please login to add products to cart.');
      return;
    }

    // Check if product already exists in cart
    const existingItem = cartItems.find(item => item.id === product.id);
    const currentQuantity = existingItem ? existingItem.quantity : 0;
    const newQuantity = currentQuantity + 1;
    
    // Add to cart
    addToCart(product);
    
    // Show success message with product name
    alert(`✅ ${product.name} added to cart!${existingItem ? `\nQuantity: ${newQuantity}` : ''}`);
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
  };

  if (loading) {
    return (
      <div className="loading">
        <p>Loading products...</p>
        <p style={{ fontSize: '14px', color: '#999', marginTop: '10px' }}>
          If this takes too long, check if the backend server is running on {API_URL}
        </p>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Hero Slideshow Section */}
      <section className="hero-section">
        <div className="slideshow-container">
          {slideshowImages.map((image, index) => (
            <div
              key={index}
              className={`slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundImage: `url(${image})` }}
            >
              <div className="slide-overlay">
                <div className="slide-content">
                  <h1 className="hero-title">Welcome to Our Store</h1>
                  <p className="hero-subtitle">Discover Amazing Products at Great Prices</p>
                  <button className="hero-cta" onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}>
                    Shop Now
                  </button>
                </div>
              </div>
            </div>
          ))}
          <button className="slide-nav prev" onClick={prevSlide}>‹</button>
          <button className="slide-nav next" onClick={nextSlide}>›</button>
          <div className="slide-indicators">
            {slideshowImages.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About Services Section */}
      <section className="about-services-section">
        <div className="container">
          <h2 className="section-title">About Our Services</h2>
          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>Get your orders delivered quickly and safely to your doorstep. We ensure prompt shipping and secure packaging.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">💳</div>
              <h3>Secure Payment</h3>
              <p>Shop with confidence using our secure payment gateway. We support multiple payment methods for your convenience.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">↩️</div>
              <h3>Easy Returns</h3>
              <p>Not satisfied? No problem! We offer hassle-free returns and exchanges within 30 days of purchase.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">⭐</div>
              <h3>Quality Guaranteed</h3>
              <p>We only offer premium quality products. Every item is carefully selected and tested for your satisfaction.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🎁</div>
              <h3>Special Offers</h3>
              <p>Enjoy exclusive deals, discounts, and special promotions throughout the year. Sign up for our newsletter!</p>
            </div>
            <div className="service-card">
              <div className="service-icon">💬</div>
              <h3>24/7 Support</h3>
              <p>Our customer support team is always ready to help you with any questions or concerns you may have.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Store Details Section */}
      <section className="store-details-section">
        <div className="container">
          <h2 className="section-title">Store Information</h2>
          <div className="store-details-grid">
            <div className="store-detail-card">
              <h3>📍 Location</h3>
              <p>Visit us at our physical store or shop online from anywhere in the world. We're here to serve you!</p>
              <p className="detail-info">123 Shopping Street, City, Country</p>
            </div>
            <div className="store-detail-card">
              <h3>🕒 Opening Hours</h3>
              <p>We're open throughout the week to serve you better.</p>
              <p className="detail-info">Monday - Friday: 9:00 AM - 8:00 PM<br />
              Saturday - Sunday: 10:00 AM - 6:00 PM</p>
            </div>
            <div className="store-detail-card">
              <h3>📞 Contact Us</h3>
              <p>Get in touch with us for any inquiries or support.</p>
              <p className="detail-info">Phone: +94 774564125<br />
              Email: support@ourstore.com</p>
            </div>
            <div className="store-detail-card">
              <h3>🌐 Online Store</h3>
              <p>Shop 24/7 from the comfort of your home. Free shipping on orders over Rs. 5,000!</p>
              <p className="detail-info">Available Worldwide<br />
              Fast & Secure Checkout</p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products-section" className="products-section">
        <div className="container">
          <h2 className="section-title">Browse Our Products</h2>
          
          {/* Category Dropdown Filter */}
          <div className="filters-section">
            <div className="filter-group category-dropdown-group">
              <label>📦 All Products:</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="category-dropdown"
              >
                <option value="">All Products ({products.length})</option>
                {categories.map((cat) => {
                  const categoryCount = products.filter(p => p.category === cat).length;
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({categoryCount})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="filter-group">
              <label>🔍 Filter by Price:</label>
              <div className="price-inputs">
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  placeholder="Min"
                  className="filter-input"
                />
                <span className="price-separator">-</span>
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  placeholder="Max"
                  className="filter-input"
                />
              </div>
            </div>

          {(selectedCategory || priceRange.min || priceRange.max) && (
            <button onClick={clearFilters} className="btn-secondary clear-filters-btn">
              ✕ Clear All Filters
            </button>
          )}
          
          <div className="products-count">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
          </div>
        </div>

        {/* Display Products by Category */}
        {products.length === 0 ? (
          <div className="no-products">
            <p>No products available.</p>
            <p style={{ fontSize: '14px', color: '#999', marginTop: '10px' }}>
              <strong>⚠️ Backend server is not running!</strong>
              <br /><br />
              Products are in the database (31 found), but the backend API server needs to be started.
              <br /><br />
              <strong>To fix this:</strong>
              <br />
              1. Open a new terminal/command prompt
              <br />
              2. Navigate to backend folder: <code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>cd backend</code>
              <br />
              3. Start the server: <code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>npm start</code>
              <br />
              4. Wait for: <code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>Server running on port 5000</code>
              <br />
              5. Click "Retry Loading Products" below
              <br /><br />
              <strong>API URL:</strong> {API_URL}
            </p>
            <button 
              onClick={fetchProducts} 
              className="btn-primary"
              style={{ marginTop: '20px' }}
            >
              Retry Loading Products
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="no-products">
            <p>No products found matching your criteria.</p>
            <button onClick={clearFilters} className="btn-secondary" style={{ marginTop: '20px' }}>
              Clear Filters
            </button>
          </div>
        ) : (
          (() => {
            const groupedProducts = groupProductsByCategory(filteredProducts);
            const categoryKeys = Object.keys(groupedProducts).sort();
            
            return categoryKeys.map((category) => (
              <div key={category} className="category-section">
                <h3 className="category-section-title">
                  <span className="category-icon">📦</span>
                  {category}
                  <span className="category-count">({groupedProducts[category].length})</span>
                </h3>
                <div className="products-grid">
                  {groupedProducts[category].map((product) => (
                    <div key={product.id} className="product-card">
                      {product.imageUrl && (
                        <img src={product.imageUrl} alt={product.name} className="product-image" />
                      )}
                      <div className="product-info">
                        <h3 className="product-name">{product.name}</h3>
                        <p className="product-category">{product.category}</p>
                        <p className="product-price">Rs. {product.price.toFixed(2)}</p>
                        <p className="product-description">{product.description}</p>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="btn-primary add-to-cart-btn"
                          disabled={!currentUser}
                          title={!currentUser ? 'Please login to add to cart' : 'Add to cart'}
                          style={!currentUser ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
                        >
                          {currentUser ? 'Add to Cart' : 'Login to Add'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ));
          })()
        )}
        </div>
      </section>
      <Footer />
      <Chatbot />
    </div>
  );
};

export default Home;


