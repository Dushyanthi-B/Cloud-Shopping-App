# Shopping Application MVP

A full-stack shopping application built with React.js, Node.js, Express.js, Firebase, and Docker.

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js with Express.js
- **Database & Cloud Services**: Firebase (Authentication, Firestore, Cloud Functions)
- **Containerization**: Docker & Docker Compose
- **Additional Services**: Google Maps API, jsPDF

## Features

- ✅ User Authentication (Sign up, Login, Email Verification)
- ✅ Product Catalog with Filters (Category & Price)
- ✅ Shopping Cart Functionality
- ✅ Checkout Flow with Billing Address
- ✅ Google Maps Integration for Location Fetching
- ✅ PDF Invoice Generation
- ✅ Order History
- ✅ Interactive Chatbot
- ✅ Dusky Pink Color Theme

## Project Structure

```
.
├── backend/              # Express.js backend
│   ├── server.js        # Main server file
│   ├── package.json     # Backend dependencies
│   └── Dockerfile       # Backend container config
├── frontend/            # React.js frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── contexts/    # React contexts (Auth, Cart)
│   │   ├── firebase/    # Firebase configuration
│   │   └── pages/       # Page components
│   ├── public/          # Static files
│   ├── package.json     # Frontend dependencies
│   ├── Dockerfile       # Frontend container config
│   └── nginx.conf       # Nginx configuration
├── functions/           # Firebase Cloud Functions
│   ├── index.js        # Cloud Functions code
│   └── package.json    # Functions dependencies
├── docker-compose.yml   # Docker compose configuration
├── firebase.json        # Firebase configuration
├── firestore.rules      # Firestore security rules
└── firestore.indexes.json  # Firestore indexes

```

## Prerequisites

- Node.js (v18 or higher)
- Docker & Docker Compose
- Firebase Account
- Google Maps API Key

## Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Create a Firestore database
5. Enable Cloud Functions

### 2. Get Firebase Configuration

1. Go to Project Settings > General
2. Scroll down to "Your apps"
3. Click on the Web icon to add a web app
4. Copy the Firebase configuration object

### 3. Get Service Account Key

1. Go to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Save the JSON file securely

### 4. Configure Firebase Security Rules

1. Go to Firestore Database > Rules
2. Deploy the rules from `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```

## Environment Variables Setup

### Backend (.env)

Create `backend/.env` file:

```env
PORT=5000
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

**Important**: For `FIREBASE_PRIVATE_KEY`, replace `\n` with actual newlines in the private key string.

### Frontend (.env)

Create `frontend/.env` file:

```env
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### Docker Compose (.env)

Create `.env` file in root directory:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

## Google Maps API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable "Geocoding API"
4. Create credentials (API Key)
5. Restrict the API key to Geocoding API for security

## Local Development Setup

### Option 1: Without Docker

#### Backend

```bash
cd backend
npm install
npm start
```

Backend will run on `http://localhost:5000`

#### Frontend

```bash
cd frontend
npm install
npm start
```

Frontend will run on `http://localhost:3000`

### Option 2: With Docker

#### Build and Run

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

- Frontend: `http://localhost`
- Backend API: `http://localhost:5000`

#### Stop Services

```bash
docker-compose down
```

## Firebase Cloud Functions Setup

### Deploy Functions

```bash
# Install Firebase CLI if not installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (if not already done)
firebase init functions

# Deploy functions
cd functions
npm install
firebase deploy --only functions
```

### Configure Email for Order Confirmations

```bash
firebase functions:config:set email.user="your-email@gmail.com" email.pass="your-app-password"
```

Or use environment variables in production.

## Seed Data (Products)

To add sample products to Firestore:

1. Go to Firebase Console > Firestore Database
2. Create a collection named `products`
3. Add documents with the following structure:

```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 29.99,
  "category": "Electronics",
  "imageUrl": "https://example.com/image.jpg"
}
```

Or use Firebase Admin SDK to seed data programmatically.

## Usage Guide

### For Users

1. **Browse Products**: Visit the home page to see all available products
2. **Filter Products**: Use category and price filters to find specific items
3. **Add to Cart**: Click "Add to Cart" on any product
4. **View Cart**: Click "Cart" in navigation to see items
5. **Checkout**: 
   - Must be logged in with verified email
   - Fill in shipping address (or use current location)
   - Place order
   - Invoice PDF will be downloaded automatically
6. **View Orders**: Click "Orders" to see order history

### For Developers

#### API Endpoints

- `GET /api/health` - Health check
- `GET /api/products` - Get all products (query params: category, minPrice, maxPrice)
- `GET /api/products/:id` - Get product by ID
- `POST /api/orders` - Create order (requires auth)
- `GET /api/orders` - Get user orders (requires auth)
- `GET /api/orders/:id` - Get order by ID (requires auth)

#### Authentication

All protected routes require Firebase ID token in Authorization header:
```
Authorization: Bearer <firebase-id-token>
```

## Color Theme

The application uses a dusky pink color scheme:
- Primary: `#D94496`
- Secondary: `#F47DBB`
- Light: `#FF99CC`
- Lightest: `#FFB6D5`

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure backend CORS is configured correctly
2. **Firebase Auth Errors**: Check Firebase configuration and enable Email/Password auth
3. **Docker Build Fails**: Check environment variables and file paths
4. **Maps API Errors**: Verify API key is correct and Geocoding API is enabled
5. **Cloud Functions Not Working**: Check Firebase CLI login and project selection

### Debug Mode

Enable debug logging:
- Backend: Add `console.log` statements
- Frontend: Check browser console
- Docker: Use `docker-compose logs -f` to view logs

## Production Deployment

### Frontend

1. Build the React app: `cd frontend && npm run build`
2. Deploy to Firebase Hosting: `firebase deploy --only hosting`
3. Or deploy Docker container to cloud service (AWS, GCP, Azure)

### Backend

1. Deploy Docker container to cloud service
2. Update `REACT_APP_BACKEND_URL` to production backend URL
3. Set up environment variables in production environment

### Firebase Functions

1. Deploy: `firebase deploy --only functions`
2. Configure environment variables in Firebase Console

## Security Notes

- Never commit `.env` files to version control
- Use environment variables for all sensitive data
- Restrict Google Maps API key to specific domains/APIs
- Regularly update dependencies for security patches
- Review and update Firestore security rules as needed

## License

This project is an MVP and is provided as-is for educational purposes.

## Support

For issues or questions, please check:
- Firebase Documentation: https://firebase.google.com/docs
- React Documentation: https://react.dev
- Express.js Documentation: https://expressjs.com
- Docker Documentation: https://docs.docker.com

