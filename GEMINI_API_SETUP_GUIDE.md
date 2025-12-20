# Gemini API Setup Guide

## How to Get Your Free Gemini API Key

Follow these simple steps to get your free Google Gemini API key:

### Step 1: Visit Google AI Studio
Go to: **https://aistudio.google.com/app/apikey**

### Step 2: Sign In
- Sign in with your Google account
- If you don't have a Google account, create one for free

### Step 3: Create API Key
1. Click on **"Create API Key"** button
2. You can choose to create the API key in:
   - An existing Google Cloud project (if you have one)
   - A new project (Google will create one automatically)
3. For most users, selecting **"Create API key in new project"** is the easiest option

### Step 4: Copy Your API Key
- Once created, your API key will be displayed
- Click the **copy icon** to copy the API key to your clipboard
- **IMPORTANT**: Keep this key secure and never commit it to version control

### Step 5: Add to Your Project
1. Open your `.env.local` file in the root directory of your project
2. Find the line that says: `GEMINI_API_KEY="YOUR_GEMINI_API_KEY_HERE"`
3. Replace `YOUR_GEMINI_API_KEY_HERE` with your actual API key
4. Example: `GEMINI_API_KEY="AIzaSyD1234567890abcdefghijklmnopqrst"`

### Step 6: Restart Your Development Server
After adding the API key, restart your development server:
```bash
npm run dev
```

## Free Tier Limits

Google Gemini API offers a generous free tier:
- **60 requests per minute (RPM)**
- **1 million tokens per minute (TPM)**
- **1,500 requests per day (RPD)**

This is more than enough for development and personal projects!

## Pricing (If You Need More)

If you exceed the free tier, Google offers pay-as-you-go pricing:
- Gemini 1.5 Flash: Very affordable for most use cases
- Gemini 1.5 Pro: More powerful, slightly higher cost

## Security Best Practices

1. **Never commit your API key to Git**
   - The `.env.local` file is already in `.gitignore`
   - Never share your API key publicly

2. **Use environment variables**
   - Always use `process.env.GEMINI_API_KEY` in your code
   - Never hardcode the API key

3. **Restrict your API key** (Optional but recommended)
   - In Google Cloud Console, you can restrict your API key to:
     - Specific APIs
     - Specific IP addresses
     - Specific HTTP referrers

## Troubleshooting

### Error: "API key not configured"
- Make sure you added the API key to `.env.local`
- Restart your development server after adding the key
- Check that there are no extra spaces or quotes

### Error: "Quota exceeded"
- You've reached the free tier limit
- Wait for the quota to reset (usually per minute or per day)
- Consider upgrading to a paid plan if needed

### Error: "Invalid API key"
- Double-check that you copied the entire API key
- Make sure there are no extra characters or spaces
- Try generating a new API key if the problem persists

## How It Works in Your Application

When a user creates an agent:
1. They enter an agent name (e.g., "Interview Coach")
2. They click the "AI Generate" button
3. Your app sends the agent name to the Gemini API
4. Gemini generates personalized, professional instructions
5. The instructions are automatically filled in the form
6. The user can edit them further if needed

## Additional Resources

- **Google AI Studio**: https://aistudio.google.com/
- **Gemini API Documentation**: https://ai.google.dev/docs
- **API Pricing**: https://ai.google.dev/pricing
- **Google Cloud Console**: https://console.cloud.google.com/

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify your API key is correct
3. Check the browser console for detailed error messages
4. Visit the Google AI Studio for API status and updates

---

**Note**: The Gemini API is completely free for development and personal use. You only pay if you exceed the generous free tier limits, which is unlikely for most applications.
