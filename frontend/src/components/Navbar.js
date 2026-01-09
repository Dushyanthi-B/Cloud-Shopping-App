import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import './Navbar.css';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const { getCartItemCount, cartItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Save cart to Firestore one final time before logout to ensure persistence
      // Cart is stored in: cartItems/{userId} collection
      if (currentUser && cartItems && cartItems.length > 0) {
        const cartRef = doc(db, 'cartItems', currentUser.uid);
        await setDoc(cartRef, { 
          items: cartItems,
          userId: currentUser.uid,
          email: currentUser.email,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      
      // Don't clear Firestore cartItems - it should persist for the user
      // Don't clear cart from UI - it should remain visible
      // Only clear localStorage
      localStorage.removeItem('cart');
      await logout();
      // Use React Router navigate instead of window.location to avoid full page reload
      // This preserves React state including cart items
      navigate('/');
    } catch (error) {
      // Even if save fails, proceed with logout
      localStorage.removeItem('cart');
      await logout();
      navigate('/');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🛍️ Shopping App
        </Link>
        <div className="navbar-links">
          <Link to="/">Home</Link>
          {currentUser && (
            <>
              <Link to="/cart">
                Cart ({getCartItemCount()})
              </Link>
              <Link to="/orders">Orders</Link>
              <span className="navbar-user">{currentUser.email}</span>
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </>
          )}
          {!currentUser && (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


