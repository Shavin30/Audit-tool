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
          "insights": { "seo": "...", "messaging": "...", "ux": "...", "content": "...", "cta": "..." },
          "recommendations": ["rec1", "rec2", "rec3"]
        }
        insights should be clearly explaiendnations of the metrics, and recommendations should be actionable steps to improve the webpage based on the insights.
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
                ux: "Images: " + metrics.images.total,
                content: "Headings - H1: " + metrics.headings.h1 + ", H2: " + metrics.headings.h2 + ", H3: " + metrics.headings.h3,
                cta: "CTA count: " + metrics.ctaCount
            },
            recommendations: ["Check API Key permissions in Google AI Studio."]
        };
    }
}

module.exports = { generateAIAnalysis };