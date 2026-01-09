import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Send verification email
    await sendEmailVerification(user);
    
    // Create user document in Firestore users collection
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        userId: user.uid,
        email: user.email,
        emailVerified: user.emailVerified,
        createdAt: serverTimestamp(),
        lastLogin: null,
        profile: {
          displayName: null,
          photoURL: null,
        }
      });
    } catch (error) {
      // Don't throw - user account is created, just document creation failed
    }
    
    return userCredential;
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Reload user to get latest email verification status
      if (user) {
        try {
          await user.reload();
          // Get fresh user data after reload
          const updatedUser = auth.currentUser;
          setCurrentUser(updatedUser);
          
          // Update or create user document with last login
          try {
            const userRef = doc(db, 'users', updatedUser.uid);
            const userSnap = await getDoc(userRef);
            
            if (userSnap.exists()) {
              // Update existing user document
              await setDoc(userRef, {
                userId: updatedUser.uid,
                email: updatedUser.email,
                emailVerified: updatedUser.emailVerified,
                lastLogin: serverTimestamp(),
              }, { merge: true });
            } else {
              // Create new user document if it doesn't exist
              await setDoc(userRef, {
                userId: updatedUser.uid,
                email: updatedUser.email,
                emailVerified: updatedUser.emailVerified,
                createdAt: serverTimestamp(),
                lastLogin: serverTimestamp(),
                profile: {
                  displayName: null,
                  photoURL: null,
                }
              });
            }
          } catch (error) {
            // Silent error handling
          }
        } catch (error) {
          setCurrentUser(user);
        }
      } else {
        // User logged out - clear all user data
        setCurrentUser(null);
        // Clear localStorage to prevent data leakage
        localStorage.removeItem('cart');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};


