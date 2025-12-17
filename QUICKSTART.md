# CIPP Analysis System - Quick Start Guide

## ✅ Installation Complete!

Your CIPP Document Analysis system is now ready to use. The development server is running on **http://localhost:3000**

## 📋 What's Been Set Up

- ✅ **Dependencies Installed**: All required packages installed
- ✅ **Development Server**: Running on port 3000
- ✅ **React Component**: CIPPAnalyzer component integrated into your app
- ✅ **Server Functions**: Backend analysis functions configured
- ✅ **Path Aliases**: `@/` import aliases configured

## 🔑 Next Steps - Configure Your API Key

### Step 1: Get Your Google Generative AI API Key

1. Visit [Google AI Studio](https://ai.google.dev/)
2. Click "Get API Key"
3. Create a new API key in Google Cloud Console
4. Copy your API key

### Step 2: Update Environment Variables

Open `.env.local` in the project root and update:

```env
VITE_GOOGLE_GENERATIVE_AI_API_KEY=your_actual_api_key_here
VITE_AUTH_TOKEN=your_auth_token_here
```

Replace:
- `your_actual_api_key_here` with your Google AI API key
- `your_auth_token_here` with your authentication token (can be any string for development)

### Step 3: Access the Application

1. Open your browser and go to **http://localhost:3000**
2. You'll see the CIPP Document Analyzer interface
3. Enter a PDF document URL to analyze

## 📖 How to Use the CIPP Analyzer

### Analyzing a Document

1. **Enter Document URL**: Paste the URL of a PDF document
2. **Click "Analyze Document"**: The system will:
   - Send the document to Google's Generative AI
   - Apply the CIPP framework classification
   - Annotate and store results
3. **View Results**: 
   - See all classified sentences/paragraphs
   - View CIPP categories (Context, Input, Process, Product, Neutral)
   - Check annotation metadata

### Example PDF URLs

You can test with any publicly accessible PDF. Some options:
- Government reports
- Research papers (PDF versions)
- Program evaluations
- Policy documents

## 🏗️ Project Structure

```
src/
├── components/
│   └── CIPPAnalyzer.jsx           # Main UI component
├── server/
│   └── cipp-analysis.ts           # Backend analysis logic
├── middleware/
│   └── auth-middleware.ts         # Authentication layer
├── lib/
│   └── annotate-gen-fn.ts         # Annotation processing
└── App.jsx                        # Main app with CIPPAnalyzer
```

## 📊 CIPP Framework Reminder

| Category | Definition |
|----------|-----------|
| **Context** | Environment, situation, needs, problems, background |
| **Input** | Resources, strategies, plans, materials |
| **Process** | Implementation, activities, procedures |
| **Product** | Outcomes, results, impacts, effectiveness |
| **Neutral** | Statements not fitting other categories |

## 🔧 Configuration Files

- `.env.local` - Your API keys and tokens (not committed to git)
- `.env.example` - Template for environment variables
- `vite.config.js` - Vite build configuration with path aliases
- `jsconfig.json` - JavaScript compiler configuration

## 🚀 Development Commands

```bash
# Start development server
npm start

# Build for production
npm run build

# Preview production build
npm preview

# Run tests
npm test
```

## 🐛 Troubleshooting

### "Cannot resolve @/server/cipp-analysis"
- Make sure path aliases are configured in both `vite.config.js` and `jsconfig.json`
- Restart the dev server: `npm start`

### "VITE_GOOGLE_GENERATIVE_AI_API_KEY is not set"
- Update `.env.local` with your API key
- Restart the dev server
- The environment variable will be available as `import.meta.env.VITE_GOOGLE_GENERATIVE_AI_API_KEY`

### "Authentication token not found"
- Set `VITE_AUTH_TOKEN` in `.env.local`
- Or provide an auth token via localStorage: `localStorage.setItem('authToken', 'your-token')`

### Port 3000 in use
- The server will automatically try another port (3001, 3002, etc.)
- Check the terminal output for the actual port

## 📚 Resources

- [Google Generative AI SDK](https://ai.google.dev/docs)
- [AI SDK Documentation](https://sdk.vercel.ai)
- [Zod Validation](https://zod.dev)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)

## ✨ Features

- ✅ PDF document analysis using AI
- ✅ Automatic CIPP classification
- ✅ Annotation system for results
- ✅ Authentication middleware
- ✅ Error handling and validation
- ✅ Real-time UI feedback

## 🎯 Next: Advanced Setup

For production deployment:
1. Set up a backend server for API calls
2. Implement persistent storage for annotations
3. Add user authentication system
4. Set up CI/CD pipeline
5. Configure environment-specific settings

---

**Everything is ready! Start analyzing documents now!** 🎉
