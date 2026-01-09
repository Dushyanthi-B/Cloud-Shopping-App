const express = require('express');
const { detectIntent } = require('../dialogflow');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ 
        response: 'Please provide a message.',
        error: 'Message is required' 
      });
    }

    const reply = await detectIntent(message, sessionId || 'user-session');
    
    // Return response in format expected by frontend
    res.json({ 
      response: reply,
      reply: reply // Keep both for compatibility
    });
  } catch (err) {
    console.error('Chatbot route error:', err);
    res.status(500).json({ 
      response: 'Sorry, I\'m having trouble connecting. Please try again later.',
      reply: 'Bot error. Try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

module.exports = router;
