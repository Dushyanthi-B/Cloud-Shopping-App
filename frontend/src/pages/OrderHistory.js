import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import jsPDF from 'jspdf';
import './OrderHistory.css';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const OrderHistory = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      console.log('Fetching orders for user:', currentUser.uid);
      const token = await currentUser.getIdToken();
      const response = await axios.get(`${API_URL}/api/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('Orders fetched:', response.data?.length || 0, 'orders');
      console.log('Orders data:', response.data);
      setOrders(response.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      setOrders([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [currentUser, navigate]);

  // Refresh orders when component becomes visible (e.g., after checkout)
  useEffect(() => {
    if (!currentUser) return;
    
    // Check if coming from checkout
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('from') === 'checkout') {
      console.log('Coming from checkout, refreshing orders...');
      // Small delay to ensure backend has saved the order
      setTimeout(() => {
        fetchOrders();
      }, 500);
    }
    
    // Refresh on window focus (when user navigates back to this page)
    const handleFocus = () => {
      if (currentUser) {
        console.log('Window focused, refreshing orders...');
        fetchOrders();
      }
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [currentUser]);


  const generateInvoice = (order) => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('Order Invoice', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Order ID: ${order.id}`, 20, 35);
    doc.text(`Date: ${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}`, 20, 42);
    doc.text(`Customer: ${currentUser.email}`, 20, 49);
    
    doc.text('Shipping Address:', 20, 60);
    doc.text(`${order.shippingAddress.street}`, 20, 67);
    if (order.shippingAddress.fullAddress) {
      doc.text(`Full Address: ${order.shippingAddress.fullAddress}`, 20, 74);
    } else {
      doc.text(`${order.shippingAddress.city || ''}`, 20, 74);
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

  if (loading) {
    return (
      <div className="order-history-container">
        <div className="container">
          <div className="loading">Loading orders...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-history-container">
      <div className="container">
        <h1 className="page-title">Order History</h1>
        {orders.length === 0 ? (
          <div className="no-orders">
            <p>You have no orders yet.</p>
            <button onClick={() => navigate('/')} className="btn-primary">
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div>
                    <h3>Order #{order.id.slice(0, 8)}</h3>
                    <p className="order-date">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleString()
                        : 'Date not available'}
                    </p>
                  </div>
                  <div className="order-status">
                    <span className={`status-badge status-${order.status}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
                <div className="order-items-summary">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-item-summary">
                      <span>{item.name} x{item.quantity}</span>
                      <span>Rs. {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                {order.shippingAddress && (
                  <div className="order-shipping">
                    <strong>📍 Shipping Address:</strong>
                    <p>{order.shippingAddress.street}</p>
                    {order.shippingAddress.city && <p>{order.shippingAddress.city}</p>}
                    {order.shippingAddress.fullAddress && (
                      <p className="full-address">{order.shippingAddress.fullAddress}</p>
                    )}
                  </div>
                )}
                <div className="order-footer">
                  <div className="order-total">
                    <span>Total: Rs. {order.total.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => generateInvoice(order)}
                    className="btn-secondary"
                  >
                    Download Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;

