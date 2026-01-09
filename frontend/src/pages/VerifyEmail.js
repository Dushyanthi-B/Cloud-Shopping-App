import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../firebase/config';
import './Auth.css';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [status, setStatus] = useState('checking'); // checking, verified, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const checkVerification = async () => {
      try {
        // Reload user to get latest verification status
        if (currentUser) {
          await currentUser.reload();
          
          if (currentUser.emailVerified) {
            setStatus('verified');
            setMessage('✅ Your account has been successfully verified! You can now login.');
            
            // Show notification for 5 seconds then redirect to login
            setTimeout(() => {
              navigate('/login', { 
                state: { 
                  message: 'Account verified successfully! Please login.',
                  verified: true 
                } 
              });
            }, 5000);
          } else {
            setStatus('error');
            setMessage('Email not yet verified. Please check your inbox and click the verification link.');
          }
        } else {
          // User not logged in, check if they're coming from email link
          const mode = searchParams.get('mode');
          const oobCode = searchParams.get('oobCode');
          
          if (mode === 'verifyEmail' && oobCode) {
            // User clicked verification link, they need to login first or we handle it
            setStatus('error');
            setMessage('Please login first, then verify your email from the link sent to your inbox.');
            setTimeout(() => {
              navigate('/login');
            }, 3000);
          } else {
            setStatus('error');
            setMessage('Please login to verify your email status.');
            setTimeout(() => {
              navigate('/login');
            }, 2000);
          }
        }
      } catch (error) {
        console.error('Verification check error:', error);
        setStatus('error');
        setMessage('Error checking verification status. Please try again.');
      }
    };

    checkVerification();
  }, [currentUser, navigate, searchParams]);

  const handleResendVerification = async () => {
    if (!currentUser) {
      setMessage('Please login first to resend verification email.');
      navigate('/login');
      return;
    }

    try {
      const { sendEmailVerification } = await import('firebase/auth');
      await sendEmailVerification(currentUser);
      setMessage('Verification email resent! Please check your inbox.');
    } catch (error) {
      setMessage('Error resending verification email: ' + error.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Email Verification</h2>
        {status === 'checking' && (
          <div className="loading-message">
            <p>Checking verification status...</p>
          </div>
        )}
        {status === 'verified' && (
          <div className="success-message" style={{ fontSize: '18px', padding: '20px' }}>
            <h3>🎉 Account Verified Successfully!</h3>
            <p>{message}</p>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              Redirecting to login page...
            </p>
          </div>
        )}
        {status === 'error' && (
          <div>
            <div className="error-message">{message}</div>
            {currentUser && !currentUser.emailVerified && (
              <button 
                onClick={handleResendVerification} 
                className="btn-secondary"
                style={{ marginTop: '15px' }}
              >
                Resend Verification Email
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
