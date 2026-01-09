# Quick Setup Guide

## Step 1: Firebase Setup

1. **Create Firebase Project**
   - Go to https://console.firebase.google.com/
   - Click "Add project"
   - Follow the setup wizard

2. **Enable Authentication**
   - Go to Authentication > Sign-in method
   - Enable "Email/Password"
   - Enable "Email verification"

3. **Create Firestore Database**
   - Go to Firestore Database
   - Click "Create database"
   - Start in test mode (we'll update rules later)
   - Choose a location

4. **Get Firebase Config**
   - Go to Project Settings > General
   - Scroll to "Your apps" section
   - Click Web icon (</>) to add web app
   - Copy the `firebaseConfig` object values

5. **Get Service Account Key**
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save the JSON file (keep it secure!)

6. **Deploy Security Rules**
   ```bash
   firebase deploy --only firestore:rules
   ```

## Step 2: Google Maps API Setup

1. Go to https://console.cloud.google.com/
2. Create a project or select existing
3. Enable "Geocoding API"
4. Go to "Credentials" > "Create Credentials" > "API Key"
5. Copy the API key
6. (Optional) Restrict the API key to Geocoding API only

## Step 3: Environment Variables

### Create Backend .env

Create `backend/.env`:
```env
PORT=5000
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n[Your private key from service account JSON]\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

**Important**: For FIREBASE_PRIVATE_KEY, copy the entire private key from the service account JSON, including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines, and replace `\n` with actual newlines.

### Create Frontend .env

Create `frontend/.env`:
```env
REACT_APP_FIREBASE_API_KEY=your-api-key-from-firebase-config
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### Create Root .env (for Docker)

Create `.env` in the root directory:
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n[Your private key]\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

## Step 4: Seed Sample Products

### Option 1: Using Seed Script

```bash
cd backend
npm install
node seed-data.js
```

### Option 2: Manual Entry via Firebase Console

1. Go to Firestore Database
2. Click "Start collection"
3. Collection ID: `products`
4. Add documents with these fields:
   - `name` (string)
   - `description` (string)
   - `price` (number)
   - `category` (string) - e.g., "Electronics", "Clothing", "Home & Kitchen"
   - `imageUrl` (string) - optional

## Step 5: Run the Application

### Option A: Local Development (Without Docker)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm start
```

Visit http://localhost:3000

### Option B: Docker

```bash
# Make sure .env file exists in root directory
docker-compose up --build
```

Visit http://localhost

## Step 6: Test the Application

1. **Sign Up**: Create a new account
2. **Verify Email**: Check your inbox and click verification link
3. **Browse Products**: View products on home page
4. **Filter**: Use category and price filters
5. **Add to Cart**: Add products to cart
6. **Checkout**: 
   - Fill in shipping address (or use "Use Current Location")
   - Place order
   - PDF invoice will download automatically
7. **View Orders**: Check order history

## Troubleshooting

### Firebase Connection Issues
- Verify all environment variables are correct
- Check that Firebase project is active
- Ensure Firestore rules are deployed

### Docker Issues
- Make sure Docker and Docker Compose are installed
- Check that .env file exists and has correct values
- Try rebuilding: `docker-compose build --no-cache`

### Google Maps Not Working
- Verify API key is correct
- Check that Geocoding API is enabled
- Ensure API key restrictions allow your domain

### Backend Not Starting
- Check that PORT 5000 is not in use
- Verify Firebase credentials in .env
- Check console for error messages

## Next Steps

- Deploy Cloud Functions (see README.md)
- Customize products in Firestore
- Update styling/colors as needed
- Add more features as required

