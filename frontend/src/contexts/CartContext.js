import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const { currentUser } = useAuth();
  const [cartLoaded, setCartLoaded] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load cart from Firestore when user logs in
  useEffect(() => {
    const loadCartFromFirestore = async () => {
      setCartLoaded(false);
      setIsInitialLoad(true);
      
      if (currentUser) {
        try {
          // Load from cartItems collection - document ID is userId, linked by email
          // Collection: cartItems/{userId}
          // Document structure: { items: [], userId: string, email: string, updatedAt: timestamp }
          const cartRef = doc(db, 'cartItems', currentUser.uid);
          const cartSnap = await getDoc(cartRef);
          
          if (cartSnap.exists()) {
            const cartData = cartSnap.data();
            const firestoreCart = cartData.items || [];
            // Always load cart items from Firestore, even if empty
            // This ensures we restore the cart state correctly
            setCartItems(firestoreCart);
          } else {
            // No Firestore cart exists, start with empty cart
            setCartItems([]);
          }
          
          // Clear localStorage when user logs in (for security)
          localStorage.removeItem('cart');
        } catch (error) {
          // Log error for debugging
          console.error('Error loading cart from Firestore:', error);
          // On error, start with empty cart (don't load from localStorage)
          setCartItems([]);
        }
        setCartLoaded(true);
        // Mark initial load as complete after a short delay to prevent saving empty cart
        setTimeout(() => setIsInitialLoad(false), 100);
      } else {
        // User logged out - DON'T clear cart from UI state
        // Keep cartItems in state so they remain visible
        // The cart will be loaded from Firestore when user logs back in
        // Only clear localStorage for security
        localStorage.removeItem('cart');
        // DO NOT clear cartItems from state - keep them visible
        // Preserve cart items in state even after logout
        // setCartItems([]); // REMOVED - don't clear cart on logout
        setCartLoaded(true);
        setIsInitialLoad(false);
      }
    };

    loadCartFromFirestore();
  }, [currentUser]);

  // Save cart to Firestore when user is logged in
  useEffect(() => {
    if (!cartLoaded) return; // Don't save before initial load
    if (!currentUser) return; // Don't save if no user (guest carts not persisted)
    if (isInitialLoad) return; // Don't save during initial load to prevent overwriting with empty cart

    const saveCart = async () => {
      try {
        // Save to cartItems collection - this will create the collection if it doesn't exist
        // Collection: cartItems/{userId}
        // Always save the current cart state
        const cartRef = doc(db, 'cartItems', currentUser.uid);
        await setDoc(cartRef, { 
          items: cartItems || [],
          userId: currentUser.uid,
          email: currentUser.email,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        // Never save to localStorage when user is logged in
        localStorage.removeItem('cart');
      } catch (error) {
        // Log error for debugging
        console.error('Error saving cart to Firestore:', error);
        // Retry once if save fails
        try {
          const cartRef = doc(db, 'cartItems', currentUser.uid);
          await setDoc(cartRef, { 
            items: cartItems || [],
            userId: currentUser.uid,
            email: currentUser.email,
            updatedAt: new Date().toISOString()
          });
        } catch (retryError) {
          console.error('Retry failed to save cart:', retryError);
        }
      }
    };

    // Save immediately when cart changes (no debounce to ensure persistence)
    saveCart();
  }, [cartItems, currentUser, cartLoaded, isInitialLoad]);

  // Save cart one final time before user logs out (when currentUser is about to become null)
  useEffect(() => {
    return () => {
      // Cleanup function - save cart one last time before component unmounts or user changes
      if (currentUser && cartLoaded && cartItems.length > 0) {
        const cartRef = doc(db, 'cartItems', currentUser.uid);
        setDoc(cartRef, { 
          items: cartItems,
          userId: currentUser.uid,
          email: currentUser.email,
          updatedAt: new Date().toISOString()
        }, { merge: true }).catch(() => {
          // Silent error handling
        });
      }
    };
  }, [currentUser, cartItems, cartLoaded]);

  const addToCart = async (product) => {
    if (!currentUser) {
      alert('Please login to add items to cart');
      return; // Can't add to cart if not logged in
    }

    const updatedItems = (() => {
      const existingItem = cartItems.find((item) => item.id === product.id);
      if (existingItem) {
        return cartItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...cartItems, { ...product, quantity: 1 }];
    })();
    
    setCartItems(updatedItems);
    
    // Save to Firestore immediately - create cartItems collection
    // Collection: cartItems/{userId}
    try {
      const cartRef = doc(db, 'cartItems', currentUser.uid);
      await setDoc(cartRef, { 
        items: updatedItems,
        userId: currentUser.uid,
        email: currentUser.email,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      // Log error for debugging
      console.error('Error saving cart to Firestore:', error);
      // Retry save if it fails
      try {
        const cartRef = doc(db, 'cartItems', currentUser.uid);
        await setDoc(cartRef, { 
          items: updatedItems,
          userId: currentUser.uid,
          email: currentUser.email,
          updatedAt: new Date().toISOString()
        });
      } catch (retryError) {
        console.error('Retry failed to save cart:', retryError);
        alert('Failed to save cart. Please try again.');
      }
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!currentUser) return;
    
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updatedItems = cartItems.map((item) =>
      item.id === productId ? { ...item, quantity } : item
    );
    setCartItems(updatedItems);
    
    // Save to Firestore immediately - create cartItems collection
    try {
      const cartRef = doc(db, 'cartItems', currentUser.uid);
      await setDoc(cartRef, { 
        items: updatedItems,
        userId: currentUser.uid,
        email: currentUser.email,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      // Retry once
      try {
        const cartRef = doc(db, 'cartItems', currentUser.uid);
        await setDoc(cartRef, { 
          items: updatedItems,
          userId: currentUser.uid,
          email: currentUser.email,
          updatedAt: new Date().toISOString()
        });
      } catch (retryError) {
        // Silent error handling
      }
    }
  };

  const removeFromCart = async (productId) => {
    if (!currentUser) return;
    
    const updatedItems = cartItems.filter((item) => item.id !== productId);
    setCartItems(updatedItems);
    
    // Save to Firestore immediately - create cartItems collection
    try {
      const cartRef = doc(db, 'cartItems', currentUser.uid);
      await setDoc(cartRef, { 
        items: updatedItems,
        userId: currentUser.uid,
        email: currentUser.email,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      // Retry once
      try {
        const cartRef = doc(db, 'cartItems', currentUser.uid);
        await setDoc(cartRef, { 
          items: updatedItems,
          userId: currentUser.uid,
          email: currentUser.email,
          updatedAt: new Date().toISOString()
        });
      } catch (retryError) {
        // Silent error handling
      }
    }
  };

  const clearCart = () => {
    setCartItems([]);
    // Clear from Firestore and localStorage - ONLY called after successful checkout
    if (currentUser) {
      const cartRef = doc(db, 'cartItems', currentUser.uid);
      setDoc(cartRef, { 
        items: [],
        userId: currentUser.uid,
        email: currentUser.email,
        updatedAt: new Date().toISOString()
      }, { merge: true }).catch(() => {
        // Silent error handling
      });
    }
    localStorage.removeItem('cart');
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartItemCount = () => {
    // Return number of unique products, not total quantity
    return cartItems.length;
  };

  const value = {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getCartItemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};


