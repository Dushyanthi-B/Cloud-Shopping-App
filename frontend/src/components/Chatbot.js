import React, { useState } from 'react';
import axios from 'axios';
import './Chatbot.css';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => {
    // Generate or retrieve a unique session ID for this user
    let sessionId = localStorage.getItem('chatbot-session-id');
    if (!sessionId) {
      sessionId = 'session-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chatbot-session-id', sessionId);
    }
    return sessionId;
  });

  const handleSend = async () => {
    if (!inputValue.trim() || loading) return;

    const userMessage = { text: inputValue, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/chatbot`, {
        message: inputValue,
        sessionId: sessionId,
      });

      const botResponse = { 
        text: response.data.response || 'Sorry, I could not process that request.',
        sender: 'bot' 
      };
      
      setMessages((prev) => [...prev, botResponse]);
    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage = { 
        text: 'Sorry, I\'m having trouble connecting. Please try again later.',
        sender: 'bot' 
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <>
      {!isOpen && (
        <button className="chatbot-toggle" onClick={() => setIsOpen(true)}>
          🛒
        </button>
      )}
      {isOpen && (
        <div className="chatbot-container">
          <div className="chatbot-header">
            <h3>Shopping Assistant</h3>
            <div className="chatbot-controls">
              <button onClick={() => setIsOpen(false)} className="chatbot-btn-minimize">
                −
              </button>
              <button onClick={() => { setIsOpen(false); setMessages([]); }} className="chatbot-btn-close">
                ×
              </button>
            </div>
          </div>
          <div className="chatbot-messages">
            {messages.length === 0 && (
              <div className="chatbot-welcome">
                Welcome! How can I help you today? Try asking about products, shipping, or orders.
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>
          <div className="chatbot-input-container">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question..."
              className="chatbot-input"
            />
            <button 
              onClick={handleSend} 
              className="chatbot-send-btn"
              disabled={loading || !inputValue.trim()}
            >
              {loading ? '...' : 'Send'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;


