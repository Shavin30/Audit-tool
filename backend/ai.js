const { GoogleGenerativeAI } = require("@google/generative-ai");

async function generateAIAnalysis(metrics) {
    // Force the SDK to use the stable v1 API
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Explicitly request the stable model
    const model = genAI.getGenerativeModel({ 
        model: "models/gemini-2.5-flash",
    });

    const systemPrompt = `
        You are a Senior Web Auditor. 
        Analyze these metrics: ${JSON.stringify(metrics)}
        Return ONLY a JSON object with:
        {
          "insights": { "seo": "...", "messaging": "...", "ux": "..." },
          "recommendations": ["rec1", "rec2", "rec3"]
        }
    `;

    try {
        const result = await model.generateContent(systemPrompt);
        const responseText = result.response.text();
        
        console.log("✅ REAL AI SUCCESS");

        const cleanJson = responseText.replace(/```json|```/g, "").trim();
        return JSON.parse(cleanJson);
    } catch (error) {
        console.error("❌ AI Error Details:", error.message);
        
        // Return structured fallback so the frontend remains functional
        return {
            insights: { 
                seo: "Audit metrics captured successfully.", 
                messaging: "Content length: " + metrics.wordCount + " words.", 
                ux: "Images: " + metrics.images.total 
            },
            recommendations: ["Check API Key permissions in Google AI Studio."]
        };
    }
}

module.exports = { generateAIAnalysis };