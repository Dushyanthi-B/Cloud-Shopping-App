/* eslint-disable no-undef */
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import axios from 'axios';
import jsPDF from 'jspdf';
import './Checkout.css';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'AIzaSyAvObRxBXL5jZ1f4e1FOcZEfmbXVA7Q3es';
const SHIPPING_FEE = 10.0;

const Checkout = () => {
  const { currentUser } = useAuth();
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    fullAddress: '', // Store the exact location
  });
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationFetched, setLocationFetched] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  // Helper function to parse address components from geocoding response
  const parseAddressComponents = (addressComponents) => {
    let street = '';
    let city = '';

    // Extract street address
    const streetNumber = addressComponents.find(comp => comp.types.includes('street_number'))?.long_name || '';
    const route = addressComponents.find(comp => comp.types.includes('route'))?.long_name || '';
    street = [streetNumber, route].filter(Boolean).join(' ').trim();

    // Extract city
    const cityComponent = addressComponents.find(comp => 
      comp.types.includes('locality') || comp.types.includes('administrative_area_level_2')
    );
    city = cityComponent?.long_name || '';

    return { street, city };
  };

  const getCurrentLocation = useCallback(async () => {
    setLocationLoading(true);
    setLocationFetched(true);
  
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. Please enter address manually.');
      setLocationLoading(false);
      return;
    }
  
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Fetch full address from Google Maps Geocoding REST API
          if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY.includes('your-')) {
            alert('Location service not configured. Please enter address manually.');
            setLocationLoading(false);
            return;
          }

          const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`;
          
          const response = await axios.get(geocodeUrl, {
            timeout: 15000,
            validateStatus: function (status) {
              return status < 500;
            }
          });
  
          // Validate response
          if (!response || !response.data) {
            throw new Error('Invalid response from geocoding API');
          }

          if (response.data.status === 'OK' && response.data.results && response.data.results.length > 0) {
            const result = response.data.results[0];
            const fullAddress = result.formatted_address;
            const addressComponents = result.address_components || [];
            
            // Parse street and city from address components
            const { street, city } = parseAddressComponents(addressComponents);
            
            setShippingAddress({
              street: street || fullAddress,
              city: city || '',
              fullAddress: fullAddress,
            });
          } else {
            // Handle different geocoding API statuses
            let errorMsg = 'Unable to retrieve address from location. ';
            if (response.data.status === 'ZERO_RESULTS') {
              errorMsg += 'No address found for this location. ';
            } else if (response.data.status === 'OVER_QUERY_LIMIT') {
              errorMsg += 'API quota exceeded. Please try again later. ';
            } else if (response.data.status === 'REQUEST_DENIED') {
              errorMsg += 'Geocoding request denied. Please check your API key settings. ';
            } else if (response.data.status === 'INVALID_REQUEST') {
              errorMsg += 'Invalid geocoding request. ';
            }
            errorMsg += 'Please enter address manually.';
            
            alert(errorMsg);
            
            // Set coordinates as fallback so user can see location was detected
            setShippingAddress({
              street: `Location detected: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
              city: 'Please enter city manually',
              fullAddress: `Coordinates: ${latitude}, ${longitude}`,
            });
          }
        } catch (error) {
          // If it's a network error, allow manual entry but still set coordinates
          if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error') || error.message.includes('ERR_INTERNET_DISCONNECTED') || error.code === 'ECONNABORTED') {
            alert('Network error detected. Your location was detected but address lookup failed. Please enter your address manually.');
            setShippingAddress({
              street: `Location detected: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
              city: 'Please enter city manually',
              fullAddress: `Coordinates: ${latitude}, ${longitude}`,
            });
          } else if (error.response) {
            const errorMsg = error.response.data?.error_message || error.response.data?.status || error.message;
            alert(`Geocoding API error: ${errorMsg}. Your location was detected. Please enter your address manually.`);
            setShippingAddress({
              street: `Location detected: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
              city: 'Please enter city manually',
              fullAddress: `Coordinates: ${latitude}, ${longitude}`,
            });
          } else {
            alert(`Error fetching address: ${error.message}. Your location was detected. Please enter your address manually.`);
            setShippingAddress({
              street: `Location detected: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
              city: 'Please enter city manually',
              fullAddress: `Coordinates: ${latitude}, ${longitude}`,
            });
          }
        } finally {
          setLocationLoading(false);
        }
      },
        (error) => {
          let errorMessage = 'Unable to get location. ';
          if (error.code === 1) {
            errorMessage += 'Location permission denied. ';
          } else if (error.code === 2) {
            errorMessage += 'Location unavailable. ';
          } else if (error.code === 3) {
            errorMessage += 'Location request timeout. ';
          }
          errorMessage += 'Please enter address manually.';
          alert(errorMessage);
          setLocationLoading(false);
        },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }, []);

  useEffect(() => {
    if (!currentUser) {
      // Redirect to signup if not logged in (user needs to create account first)
      navigate('/signup', { state: { from: '/checkout' } });
      return;
    }

    // Check email verification status
    const checkVerification = async () => {
      try {
        await currentUser.reload();
        const updatedUser = auth.currentUser;
        
        if (!updatedUser?.emailVerified) {
          alert('Please verify your email before checkout. Check your inbox for the verification link.');
          navigate('/login', { state: { message: 'Please verify your email before checkout.', from: '/checkout' } });
          return;
        }

        // User is verified, proceed with checkout
        if (cartItems.length === 0) {
          navigate('/cart');
          return;
        }

        // Auto-fetch location on mount
        if (!locationFetched) {
          getCurrentLocation();
        }
      } catch (err) {
      }
    };

    if (currentUser) {
      checkVerification();
    }
  }, [currentUser, cartItems, navigate, locationFetched, getCurrentLocation]);
  
  

  const generateInvoice = (order) => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text('Order Invoice', 20, 20);

    doc.setFontSize(12);
    doc.text(`Order ID: ${order.id}`, 20, 35);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 42);
    doc.text(`Customer: ${currentUser.email}`, 20, 49);

    doc.text('Shipping Address:', 20, 60);
    doc.text(`${order.shippingAddress.street}`, 20, 67);
    doc.text(`${order.shippingAddress.city}`, 20, 74);
    if (order.shippingAddress.fullAddress) {
      doc.text(`Full Address: ${order.shippingAddress.fullAddress}`, 20, 81);
    }

    let yPos = 95;
    doc.text('Items:', 20, yPos);
    yPos += 10;

    order.items.forEach((item) => {
      doc.text(`${item.name} (x${item.quantity})`, 25, yPos);
      doc.text(`Rs. ${(item.price * item.quantity).toFixed(2)}`, 180, yPos);
      yPos += 7;
    });

    yPos += 5;
    doc.line(20, yPos, 190, yPos);
    yPos += 10;

    doc.text(`Subtotal: Rs. ${(order.total - order.shippingFee).toFixed(2)}`, 160, yPos);
    yPos += 7;
    doc.text(`Shipping: Rs. ${order.shippingFee.toFixed(2)}`, 160, yPos);
    yPos += 7;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(`Total: Rs. ${order.total.toFixed(2)}`, 160, yPos);

    doc.save(`invoice-${order.id}.pdf`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!shippingAddress.street || !shippingAddress.city) {
      alert('Please fill in street address and city');
      return;
    }

    setLoading(true);

    try {
      const subtotal = getTotalPrice();
      const total = subtotal + SHIPPING_FEE;

      const token = await currentUser.getIdToken();
      const orderData = {
        items: cartItems,
        total,
        shippingAddress,
        shippingFee: SHIPPING_FEE,
      };

      const response = await axios.post(`${API_URL}/api/orders`, orderData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Ensure we have the order ID from the response
      const orderId = response.data.orderId || response.data.id;
      const order = { 
        id: orderId, 
        ...orderData,
        createdAt: new Date(),
        status: response.data.status || 'pending'
      };
      
      // Only proceed if order was successfully created
      if (response.status === 200 || response.status === 201) {
        setOrderDetails(order);
        setOrderPlaced(true);

        // Generate invoice
        generateInvoice(order);
        
        // Clear cart ONLY after successful order placement
        clearCart();
      } else {
        throw new Error('Order creation failed');
      }
    } catch (error) {
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="checkout-container">
        <div className="container">
          <div className="order-confirmation">
            <h1 className="success-title">Order Placed Successfully!</h1>
            <p>Thank you for your order. Your invoice has been downloaded.</p>
            <p>Order ID: {orderDetails.id}</p>
            <div className="confirmation-buttons">
              <button 
                onClick={() => {
                  navigate('/orders?from=checkout');
                }} 
                className="btn-primary"
              >
                View Order History
              </button>
              <button onClick={() => navigate('/')} className="btn-secondary">
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const total = subtotal + SHIPPING_FEE;

  return (
    <div className="checkout-container">
      <div className="container">
        <h1 className="page-title">Checkout</h1>
        <div className="checkout-content">
          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-section">
              <h2>Shipping Address</h2>
              {locationLoading && (
                <div className="location-loading">
                  <p>📍 Fetching your location...</p>
                </div>
              )}
              {!locationLoading && !shippingAddress.street && (
                <div className="location-prompt">
                  <p>Location will be fetched automatically. If it fails, you can enter manually.</p>
                </div>
              )}
              <button
                type="button"
                onClick={getCurrentLocation}
                className="btn-secondary location-btn"
                disabled={locationLoading}
              >
                {locationLoading ? 'Loading...' : '📍 Fetch Current Location'}
              </button>

              {shippingAddress.fullAddress && (
                <div className="full-address-display">
                  <p><strong>Exact Location:</strong> {shippingAddress.fullAddress}</p>
                </div>
              )}

              <input
                type="text"
                placeholder="Street Address"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                className="input-field"
                required
              />
              <input
                type="text"
                placeholder="City"
                value={shippingAddress.city}
                onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                className="input-field"
                required
              />
              <p className="manual-entry-note">
                You can edit the address fields above if needed.
              </p>
            </div>

            <div className="form-section">
              <h2>Order Summary</h2>
              <div className="order-items">
                {cartItems.map((item) => (
                  <div key={item.id} className="order-item">
                    <span>
                      {item.name} x{item.quantity}
                    </span>
                    <span>Rs. {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="order-totals">
                <div className="total-row">
                  <span>Subtotal:</span>
                  <span>Rs. {subtotal.toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>Shipping:</span>
                  <span>Rs. {SHIPPING_FEE.toFixed(2)}</span>
                </div>
                <div className="total-row final-total">
                  <span>Total:</span>
                  <span>Rs. {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary submit-order-btn" disabled={loading}>
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
