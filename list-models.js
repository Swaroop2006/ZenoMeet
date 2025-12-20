const https = require('https');
const fs = require('fs');
const path = require('path');

// Read .env.local manually to get the key
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const match = envContent.match(/GEMINI_API_KEY="([^"]+)"/);

if (!match) {
    console.error("Could not find GEMINI_API_KEY in .env.local");
    process.exit(1);
}

const apiKey = match[1];
console.log(`Checking models for API Key: ${apiKey.substring(0, 10)}...`);

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        try {
            const response = JSON.parse(data);
            if (response.error) {
                console.error("API Error:", response.error);
            } else if (response.models) {
                console.log("Available Models:");
                response.models.forEach(m => {
                    if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')) {
                        console.log(`- ${m.name.replace('models/', '')}`);
                    }
                });
            } else {
                console.log("Unexpected response:", response);
            }
        } catch (e) {
            console.error("Error parsing response:", e);
            console.log("Raw data:", data);
        }
    });
}).on('error', (e) => {
    console.error("Network error:", e);
});