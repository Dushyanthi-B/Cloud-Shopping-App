# Dialogflow ES Integration Guide

## ✅ Step 1: Enable Dialogflow API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (same as Firebase project)
3. Enable **Dialogflow API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Dialogflow API"
   - Click "Enable"

## ✅ Step 2: Create Service Account & Download Key

1. Go to "IAM & Admin" → "Service Accounts"
2. Click "Create Service Account"
3. Name it: `dialogflow-service`
4. Grant role: **"Dialogflow API Client"**
5. Click "Done"
6. Click on the service account you created
7. Go to "Keys" tab → "Add Key" → "Create new key"
8. Choose **JSON** format
9. Download the JSON file
10. **Save it as**: `backend/dialogflow-key.json`

## ✅ Step 3: Get Dialogflow Project ID

1. Go to [Dialogflow Console](https://dialogflow.cloud.google.com/)
2. Select your agent (or create one)
3. Go to Settings (⚙️) → General
4. Copy the **Project ID** (e.g., `your-project-id-12345`)

## ✅ Step 4: Install Backend Package

```bash
cd backend
npm install @google-cloud/dialogflow
```

## ✅ Step 5: Set Environment Variables

Add to `backend/.env` file:

```env
# Dialogflow Configuration
DIALOGFLOW_PROJECT_ID=your-project-id-here
DIALOGFLOW_LANGUAGE_CODE=en
GOOGLE_APPLICATION_CREDENTIALS=./dialogflow-key.json
```

**Note**: Replace `your-project-id-here` with your actual Dialogflow Project ID from Step 3.

## ✅ Step 6: Add Service Account Key to Backend

1. Place the downloaded JSON key file in the `backend/` folder
2. Name it: `dialogflow-key.json`
3. **Important**: Add to `.gitignore`:
   ```
   backend/dialogflow-key.json
   ```

## ✅ Step 7: Test the Integration

1. **Start Backend**:
   ```bash
   cd backend
   npm start
   ```
   You should see: `Dialogflow Project ID: your-project-id`

2. **Start Frontend**:
   ```bash
   cd frontend
   npm start
   ```

3. **Test Chatbot**:
   - Open your app in browser
   - Click the chatbot button (🛒) in bottom right
   - Send a message like "Hello" or "What products do you have?"
   - You should get a response from Dialogflow!

## 🎯 What's Already Done

✅ Backend endpoint added: `/api/chatbot`  
✅ Frontend chatbot updated to use Dialogflow  
✅ Session management for conversations  
✅ Error handling added  

## 🔧 Troubleshooting

**Error: "Dialogflow API not enabled"**
- Go to Google Cloud Console → Enable Dialogflow API

**Error: "Permission denied"**
- Check service account has "Dialogflow API Client" role
- Verify the JSON key file is in `backend/` folder

**Error: "Project not found"**
- Verify `DIALOGFLOW_PROJECT_ID` in `.env` matches your Dialogflow project

**No response from chatbot**
- Check backend console for errors
- Verify backend is running on port 5000
- Check browser console for API errors

## 📝 Next Steps

1. Create more intents in Dialogflow Console
2. Add training phrases for each intent
3. Customize responses in Dialogflow
4. Test different conversation flows

## 🔒 Security Notes

- ✅ `dialogflow-key.json` is already in `.gitignore`
- ⚠️ Never commit service account keys to Git
- 🔐 For production, use Google Cloud Secret Manager
