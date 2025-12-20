// Using direct REST API instead of SDK due to v1beta issues

/**
 * Generate agent instructions based on the agent name using Gemini AI
 * @param agentName - The name of the agent to generate instructions for
 * @returns AI-generated instructions
 */
export async function generateAgentInstructions(agentName: string): Promise<string> {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured. Please add it to your .env.local file.");
    }

    if (apiKey === "YOUR_GEMINI_API_KEY_HERE") {
      throw new Error("Please replace YOUR_GEMINI_API_KEY_HERE with your actual Gemini API key from https://aistudio.google.com/app/apikey");
    }

    if (!agentName || agentName.trim().length === 0) {
      throw new Error("Agent name is required to generate instructions.");
    }

    console.log("Attempting to generate instructions for:", agentName);
    console.log("Using API key:", apiKey.substring(0, 10) + "...");
    console.log("Using Model: gemini-flash-latest");

    // Create a detailed prompt for instruction generation
    const prompt = `You are an AI assistant that helps create detailed instructions for AI agents. 

Given an agent name: "${agentName}"

Generate clear, professional, and comprehensive instructions for this AI agent. The instructions should:
1. Define the agent's primary role and expertise
2. Describe how the agent should interact with users
3. Specify the type of assistance it provides
4. Include any relevant best practices or guidelines
5. Be written in second person (You are...)
6. Be between 50-150 words
7. Be professional and actionable

Generate ONLY the instructions text without any additional commentary, explanations, or formatting markers. Start directly with "You are..." and provide the complete instructions in a single paragraph.`;

    // Use REST API directly with v1beta endpoint (this is the correct working endpoint)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("API Error Response:", errorData);
      
      // Extract detailed error message if available
      const detailedMsg = errorData.error?.message || JSON.stringify(errorData);
      throw new Error(`API request failed: ${response.status} ${response.statusText} - ${detailedMsg}`);
    }

    const data = await response.json();
    console.log("API Response received successfully");

    if (!data.candidates || data.candidates.length === 0) {
      throw new Error("No response generated from Gemini API");
    }

    const generatedText = data.candidates[0].content.parts[0].text;

    if (!generatedText || generatedText.trim().length === 0) {
      throw new Error("Failed to generate instructions. Please try again.");
    }

    // Clean up the response (remove any markdown formatting if present)
    let cleanedText = generatedText.trim();
    
    // Remove markdown code blocks if present
    cleanedText = cleanedText.replace(/```[\s\S]*?```/g, '');
    cleanedText = cleanedText.replace(/`/g, '');
    
    // Remove extra whitespace
    cleanedText = cleanedText.replace(/\n\n+/g, '\n\n');
    cleanedText = cleanedText.trim();

    return cleanedText;
  } catch (error: any) {
    console.error("Error generating instructions with Gemini:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      statusText: error.statusText,
      type: error.constructor?.name
    });
    
    // Check for specific error types
    const errorMessage = error.message?.toLowerCase() || '';
    const errorString = JSON.stringify(error).toLowerCase();
    
    // API key errors
    if (errorMessage.includes("api") && (errorMessage.includes("key") || errorMessage.includes("invalid"))) {
      throw new Error("Gemini API key is invalid. Please verify your API key at https://aistudio.google.com/app/apikey");
    }
    
    // Quota/rate limit errors
    if (errorMessage.includes("quota") || errorMessage.includes("rate limit") || error.status === 429) {
      throw new Error("Gemini API quota exceeded. Please try again in a few minutes.");
    }
    
    // Permission/authentication errors
    if (error.status === 403 || errorMessage.includes("permission") || errorMessage.includes("forbidden")) {
      throw new Error("Access denied. Please check if your Gemini API key has the correct permissions.");
    }
    
    // Model not found or disabled
    if (error.status === 404 || errorMessage.includes("not found") || errorMessage.includes("model")) {
      throw new Error("The Gemini model is not available. This may be due to your API key restrictions or regional availability. Please verify your API key at https://aistudio.google.com/app/apikey");
    }
    
    // Network/connectivity errors
    if (errorMessage.includes("fetch") || errorMessage.includes("network") || 
        errorMessage.includes("enotfound") || errorMessage.includes("timeout") ||
        error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      throw new Error("Cannot connect to Gemini API. Please check your internet connection and try again.");
    }
    
    // Generic API errors with status
    if (error.status) {
      throw new Error(`Gemini API error (${error.status}): ${error.message || 'Unknown error'}. Please try again.`);
    }
    
    // Fallback error
    throw new Error(error.message || "Failed to generate instructions. Please try again.");
  }
}

/**
 * Validate if Gemini API is properly configured
 * @returns boolean indicating if the API is configured
 */
export function isGeminiConfigured(): boolean {
  return !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 0;
}
