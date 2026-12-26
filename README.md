# LeafCare AI — Plant Disease Detection

Simple, green-themed web app to upload a plant leaf photo and get an AI disease diagnosis with step-by-step cure instructions.

## Pages
- **Landing Page (`/`)**: Overview, how it works, features, sample report preview.
- **Login Page (`/login`)**: Simple Sign In / Create Account (plus 1-click Demo Account button).
- **Dashboard (`/dashboard`)**: Upload/drag-and-drop a plant photo, click **Analyse Plant**, view full diagnosis & cure report, print/save PDF, and revisit recent scans.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
   *(On Windows PowerShell if `npm` scripts are blocked, use `npm.cmd install`.)*

2. Enable **Live AI Analysis** (optional — app runs in Demo Preview Mode without it):
   - Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).
   - Copy `.env.example` to `.env.local` and paste your key:
     ```env
     GEMINI_API_KEY=your_actual_key_here
     GEMINI_MODEL=gemini-3.8-flash
     ```

3. Start the app:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

## Demo Login
- **Email:** `demo@leafcare.app`
- **Password:** `password123`
- Or click **Continue with Demo Account** on the login page.

## Deploy to Vercel (Fastest)
1. Push this folder to a new GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google AI Studio key
   - `GEMINI_MODEL` = `gemini-3.8-flash` *(optional)*
4. Click **Deploy**. Vercel automatically builds the Vite app and deploys `/api/analyze.js` as a serverless function.
