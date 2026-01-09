const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Firebase Admin
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// Middleware
app.use(cors());
app.use(express.json());

// Import chatbot routes
const chatbotRoutes = require('./routes/chatbot');
app.use('/api/chatbot', chatbotRoutes);

// Verify Firebase Token Middleware
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const { category, minPrice, maxPrice } = req.query;
    let query = db.collection('products');
    
    if (category) {
      query = query.where('category', '==', category);
    }
    
    const snapshot = await query.get();
    let products = [];
    
    snapshot.forEach(doc => {
      products.push({ id: doc.id, ...doc.data() });
    });
    
    // Filter by price
    if (minPrice) {
      products = products.filter(p => p.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      products = products.filter(p => p.price <= parseFloat(maxPrice));
    }
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product by ID
app.get('/api/products/:id', async (req, res) => {
  try {
    const doc = await db.collection('products').doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create order (requires authentication)
app.post('/api/orders', verifyToken, async (req, res) => {
  try {
    const { items, total, shippingAddress, shippingFee } = req.body;
    const order = {
      userId: req.user.uid,
      items,
      total,
      shippingAddress,
      shippingFee,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    const docRef = await db.collection('orders').add(order);
    
    // Return order with ID for frontend
    const createdOrder = { 
      id: docRef.id, 
      orderId: docRef.id, // Include both for compatibility
      ...order 
    };
    
    console.log('Order created:', docRef.id, 'for user:', req.user.uid);
    res.json(createdOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user orders (requires authentication)
app.get('/api/orders', verifyToken, async (req, res) => {
  try {
    console.log('Fetching orders for user:', req.user.uid);
    
    // Try with orderBy first, fallback to without if index doesn't exist
    let snapshot;
    try {
      snapshot = await db
        .collection('orders')
        .where('userId', '==', req.user.uid)
        .orderBy('createdAt', 'desc')
        .get();
    } catch (indexError) {
      // If index error, fetch without orderBy and sort in memory
      console.warn('Index error, fetching without orderBy:', indexError.message);
      snapshot = await db
        .collection('orders')
        .where('userId', '==', req.user.uid)
        .get();
    }
    
    const orders = [];
    snapshot.forEach(doc => {
      const orderData = doc.data();
      
      // Handle Firestore Timestamp properly - convert to ISO string for JSON
      let createdAt = null;
      if (orderData.createdAt) {
        if (orderData.createdAt.toDate) {
          // It's a Firestore Timestamp object
          createdAt = orderData.createdAt.toDate().toISOString();
        } else if (orderData.createdAt._seconds) {
          // It's a serialized timestamp
          createdAt = new Date(orderData.createdAt._seconds * 1000).toISOString();
        } else if (orderData.createdAt instanceof Date) {
          createdAt = orderData.createdAt.toISOString();
        } else {
          // Try to parse as date
          try {
            createdAt = new Date(orderData.createdAt).toISOString();
          } catch (e) {
            console.warn('Could not parse createdAt:', orderData.createdAt);
            createdAt = null;
          }
        }
      }
      
      orders.push({ 
        id: doc.id, 
        ...orderData,
        createdAt: createdAt
      });
    });
    
    // Sort in descending order (newest first)
    orders.sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });
    
    console.log(`Returning ${orders.length} orders for user ${req.user.uid}`);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get order by ID (requires authentication)
app.get('/api/orders/:id', verifyToken, async (req, res) => {
  try {
    const doc = await db.collection('orders').doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    const order = { id: doc.id, ...doc.data() };
    if (order.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dialogflow Chatbot Endpoint is now handled by routes/chatbot.js

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Dialogflow integration: Ready`);
});
