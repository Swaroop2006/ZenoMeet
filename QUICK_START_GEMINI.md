# Quick Start: Gemini API for Agent Instructions

## 🚀 Get Your Free API Key (2 Minutes)

1. **Visit**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. **Click** "Create API Key" → "Create API key in new project"
4. **Copy** the generated API key

## 📝 Add to Your Project

Open `.env.local` and replace:
```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY_HERE"
```

With your actual key:
```env
GEMINI_API_KEY="AIzaSyD1234567890abcdefghijklmnopqrst"
```

## 🔄 Restart Server

```bash
npm run dev
```

## ✨ How to Use

1. Go to **Create Agent** page
2. Enter agent name (e.g., "Interview Coach")
3. Click **"AI Generate"** button
4. Wait 2-3 seconds
5. AI-generated instructions appear! ✅

## 🎯 What You Get

Instead of random samples, you get intelligent instructions like:

**For "Interview Coach":**
> "You are an expert interview coach with extensive experience in career development and talent acquisition. Your role is to help users prepare for job interviews by providing tailored practice questions, constructive feedback on their responses, and strategic advice on interview techniques. Focus on building confidence, improving communication skills, and highlighting the user's strengths. Offer insights on common interview questions, body language, and follow-up strategies to ensure success."

## 🆓 Free Tier

- **60 requests/minute**
- **1,500 requests/day**
- **100% FREE** for development & personal use

## ❌ Troubleshooting

**Error: "API key not configured"**
- Add key to `.env.local`
- Restart dev server

**Error: "Please enter agent name"**
- Type an agent name first before clicking button

**Error: "Quota exceeded"**
- Wait 1 minute, try again
- Check: https://aistudio.google.com/

## 📚 More Info

See `GEMINI_API_SETUP_GUIDE.md` for detailed documentation.

---

**That's it!** You're now using AI to generate professional agent instructions! 🎉
