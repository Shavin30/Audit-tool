const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { scrapeUrl } = require('./scraper');
const { generateAIAnalysis } = require('./ai');

const app = express();
app.use(cors()); 
app.use(express.json());

app.post('/api/audit', async (req, res) => {
    const { url } = req.body; // Accepts a single URL [cite: 4, 12]
    
    if (!url) return res.status(400).json({ error: "URL is required" });

    try {
        // Step 1: Extract Factual Metrics (Required) [cite: 16, 17]
        const factualMetrics = await scrapeUrl(url);
        
        // Step 2: Generate AI Insights (Required) [cite: 25, 26]
        const aiAnalysis = await generateAIAnalysis(factualMetrics);
        
        // Final Structured Output [cite: 46, 59]
        res.json({
            success: true,
            factualMetrics,
            aiAnalysis
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));