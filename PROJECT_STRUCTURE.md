# Project Structure Overview

## Complete File Tree

```
.
├── backend/
│   ├── server.js              # Express.js server with API routes
│   ├── package.json           # Backend dependencies
│   ├── Dockerfile             # Backend container configuration
│   ├── .env.example           # Environment variables template
│   ├── .gitignore             # Git ignore rules
│   └── seed-data.js           # Script to seed sample products
│
├── frontend/
│   ├── public/
│   │   └── index.html         # HTML template
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   │   ├── Navbar.js      # Navigation bar component
│   │   │   ├── Navbar.css
│   │   │   ├── Chatbot.js     # Interactive chatbot component
│   │   │   └── Chatbot.css
│   │   ├── contexts/          # React Context providers
│   │   │   ├── AuthContext.js # Authentication context
│   │   │   └── CartContext.js # Shopping cart context
│   │   ├── firebase/
│   │   │   └── config.js      # Firebase configuration
│   │   ├── pages/             # Page components
│   │   │   ├── Home.js        # Product listing page
│   │   │   ├── Home.css
│   │   │   ├── Cart.js        # Shopping cart page
│   │   │   ├── Cart.css
│   │   │   ├── Checkout.js    # Checkout page
│   │   │   ├── Checkout.css
│   │   │   ├── Login.js       # Login page
│   │   │   ├── Signup.js      # Sign up page
│   │   │   ├── Auth.css       # Shared auth styles
│   │   │   ├── OrderHistory.js # Order history page
│   │   │   └── OrderHistory.css
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # Global app styles
│   │   ├── index.js           # React entry point
│   │   └── index.css          # Global styles
│   ├── Dockerfile             # Frontend container (multi-stage build)
│   ├── nginx.conf             # Nginx configuration for production
│   ├── package.json           # Frontend dependencies
│   ├── .env.example           # Environment variables template
│   └── .gitignore             # Git ignore rules
│
├── functions/                 # Firebase Cloud Functions
│   ├── index.js              # Cloud Functions code
│   ├── package.json          # Functions dependencies
│   └── .gitignore
│
├── docker-compose.yml        # Docker compose configuration
├── firebase.json             # Firebase project configuration
├── firestore.rules           # Firestore security rules
├── firestore.indexes.json    # Firestore indexes
├── .env.example              # Root environment variables template
├── .gitignore                # Root git ignore
├── README.md                 # Main documentation
├── SETUP.md                  # Quick setup guide
└── PROJECT_STRUCTURE.md      # This file

```

## Key Components

### Backend (`backend/`)

- **server.js**: Main Express server
  - Product endpoints (GET /api/products)
  - Order endpoints (POST/GET /api/orders)
  - Firebase Admin SDK integration
  - Token verification middleware

### Frontend (`frontend/src/`)

#### Components
- **Navbar**: Navigation with cart count and user info
- **Chatbot**: Interactive shopping assistant with Q&A pairs

#### Contexts
- **AuthContext**: Manages user authentication state
- **CartContext**: Manages shopping cart state (localStorage persistence)

#### Pages
- **Home**: Product catalog with filters
- **Cart**: Shopping cart with quantity controls
- **Checkout**: Order placement with address and PDF invoice
- **Login/Signup**: Authentication pages
- **OrderHistory**: User order history with invoice download

### Cloud Functions (`functions/`)

- **sendOrderConfirmation**: Sends email on order creation
- **sendVerificationReminder**: Optional user verification reminder

## Technology Stack

### Frontend
- React.js 18
- React Router v6
- Firebase Auth & Firestore (client SDK)
- Axios for API calls
- jsPDF for invoice generation
- Google Maps JS API Loader

### Backend
- Node.js
- Express.js
- Firebase Admin SDK
- CORS middleware

### Infrastructure
- Firebase (Auth, Firestore, Functions)
- Docker & Docker Compose
- Nginx (production frontend)

## Data Flow

1. **Products**: Stored in Firestore `products` collection
2. **Orders**: Created via backend API, stored in Firestore `orders` collection
3. **Cart**: Stored in browser localStorage
4. **Authentication**: Managed by Firebase Auth
5. **Email Notifications**: Triggered by Cloud Functions on order creation

## Environment Variables

### Backend
- `FIREBASE_PROJECT_ID`
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_CLIENT_EMAIL`
- `GOOGLE_MAPS_API_KEY`
- `PORT`

### Frontend
- `REACT_APP_FIREBASE_API_KEY`
- `REACT_APP_FIREBASE_AUTH_DOMAIN`
- `REACT_APP_FIREBASE_PROJECT_ID`
- `REACT_APP_FIREBASE_STORAGE_BUCKET`
- `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
- `REACT_APP_FIREBASE_APP_ID`
- `REACT_APP_BACKEND_URL`
- `REACT_APP_GOOGLE_MAPS_API_KEY`

## Color Theme

- Primary: `#D94496`
- Secondary: `#F47DBB`
- Light: `#FF99CC`
- Lightest: `#FFB6D5`

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/products` - Get products (query: category, minPrice, maxPrice)
- `GET /api/products/:id` - Get product by ID
- `POST /api/orders` - Create order (auth required)
- `GET /api/orders` - Get user orders (auth required)
- `GET /api/orders/:id` - Get order by ID (auth required)

