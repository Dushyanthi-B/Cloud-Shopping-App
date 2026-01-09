/**
 * Seed script to populate Firestore with sample products
 * Run with: node seed-data.js
 * Make sure your .env file is configured with Firebase credentials
 */

const admin = require('firebase-admin');
require('dotenv').config();

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const sampleProducts = [
  // Electronics
  {
    name: 'Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life',
    price: 99.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
  },
  {
    name: 'Smart Watch',
    description: 'Feature-rich smartwatch with fitness tracking, heart rate monitor, and GPS',
    price: 249.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
  },
  {
    name: 'Laptop Stand',
    description: 'Adjustable aluminum laptop stand for ergonomic workspace',
    price: 34.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500',
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with precision tracking and long battery life',
    price: 29.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500',
  },
  {
    name: 'USB-C Hub',
    description: 'Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader',
    price: 49.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500',
  },
  {
    name: 'Bluetooth Speaker',
    description: 'Portable Bluetooth speaker with 360-degree sound and waterproof design',
    price: 79.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500',
  },
  // Clothing
  {
    name: 'Cotton T-Shirt',
    description: 'Comfortable 100% organic cotton t-shirt in various colors',
    price: 19.99,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
  },
  {
    name: 'Jeans',
    description: 'Classic fit denim jeans with stretch for comfort',
    price: 49.99,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500',
  },
  {
    name: 'Hoodie',
    description: 'Warm and cozy hoodie perfect for casual wear',
    price: 39.99,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a4?w=500',
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with cushioned sole for maximum comfort',
    price: 89.99,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
  },
  {
    name: 'Winter Jacket',
    description: 'Waterproof winter jacket with insulated lining',
    price: 129.99,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500',
  },
  // Home & Kitchen
  {
    name: 'Coffee Maker',
    description: 'Programmable drip coffee maker with 12-cup capacity',
    price: 79.99,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1517668808823-833308c3749c?w=500',
  },
  {
    name: 'Air Fryer',
    description: 'Digital air fryer for healthy cooking with 5.5L capacity',
    price: 119.99,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1608039829570-1c0b3e1c179f?w=500',
  },
  {
    name: 'Dinnerware Set',
    description: 'Complete 16-piece ceramic dinnerware set for 4 people',
    price: 59.99,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=500',
  },
  {
    name: 'Bedding Set',
    description: 'Luxury cotton bedding set with pillowcases and duvet cover',
    price: 89.99,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1584100936595-8f4de33fe789?w=500',
  },
  // Accessories
  {
    name: 'Backpack',
    description: 'Durable hiking backpack with multiple compartments and water bottle holder',
    price: 59.99,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
  },
  {
    name: 'Sunglasses',
    description: 'UV protection sunglasses with polarized lenses',
    price: 39.99,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
  },
  {
    name: 'Wallet',
    description: 'Genuine leather wallet with RFID blocking technology',
    price: 34.99,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500',
  },
  {
    name: 'Watch',
    description: 'Classic analog watch with leather strap and water resistance',
    price: 69.99,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
  },
  // Sports
  {
    name: 'Yoga Mat',
    description: 'Non-slip premium yoga mat with carrying strap',
    price: 24.99,
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500',
  },
  {
    name: 'Dumbbells Set',
    description: 'Adjustable dumbbells set from 5-25 lbs per dumbbell',
    price: 149.99,
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
  },
  {
    name: 'Basketball',
    description: 'Official size basketball with premium grip',
    price: 29.99,
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500',
  },
  {
    name: 'Tennis Racket',
    description: 'Professional tennis racket with carbon fiber frame',
    price: 89.99,
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1622163642999-7004f8a8b0c8?w=500',
  },
];

async function seedProducts() {
  try {
    const batch = db.batch();
    const collectionRef = db.collection('products');

    sampleProducts.forEach((product) => {
      const docRef = collectionRef.doc();
      batch.set(docRef, product);
    });

    await batch.commit();
    console.log(`✅ Successfully added ${sampleProducts.length} products to Firestore`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    process.exit(1);
  }
}

seedProducts();

