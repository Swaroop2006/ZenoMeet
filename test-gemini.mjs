// Test script to check available Gemini models
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error("GEMINI_API_KEY not found in .env.local");
    process.exit(1);
  }
  
  console.log("Testing with API key:", apiKey.substring(0, 15) + "...");
  
  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Try different model names
  const modelsToTry = [
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro",
    "models/gemini-1.5-flash",
    "models/gemini-pro"
  ];
  
  for (const modelName of modelsToTry) {
    try {
      console.log(`\nTrying model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      
      const result = await model.generateContent("Say hello");
      const response = result.response;
      const text = response.text();
      
      console.log(`✅ SUCCESS with model: ${modelName}`);
      console.log(`Response: ${text.substring(0, 50)}...`);
      break;
    } catch (error) {
      console.log(`❌ Failed with ${modelName}:`, error.message);
    }
  }
}

testGemini().catch(console.error);
