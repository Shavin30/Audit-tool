# Prompt Logs / Reasoning Traces

This document captures how the AI layer is instructed, grounded in data, and what it produced before any UI formatting. It is meant to demonstrate AI-native orchestration, traceability, and transparency.

## 1. System Prompt (Instructions)

The system prompt defines the AI's **role** and the required **output shape**. This ensures the model behaves like a professional auditor and returns structured JSON that the frontend can render reliably.

Backticks version of the `systemPrompt` from `backend/ai.js`:

```
You are a Senior Web Auditor. 
Analyze these metrics: ${JSON.stringify(metrics)}
Return ONLY a JSON object with:
{
  "insights": { "seo": "...", "messaging": "...", "ux": "...", "content": "...", "cta": "..." },
  "recommendations": ["rec1", "rec2", "rec3"]
}
insights should be clearly explaiendnations of the metrics, and recommendations should be actionable steps to improve the webpage based on the insights.
```

## 2. Structured Input (Grounding)

The scraper extracts **factual metrics** from the target page and sends them as structured JSON. This grounding data ensures the AI’s analysis is tied to real, measurable signals instead of speculation.

Example factual metrics payload sent to the model:

```
{
  "wordCount": 387,
  "headings": { "h1": 0, "h2": 10, "h3": 0 },
  "ctaCount": 40,
  "links": { "internal": 74, "external": 40 },
  "images": { "total": 26, "percentMissingAlt": "61.54" },
  "meta": {
    "title": "Premier League Football News, Fixtures, Scores & Results",
    "description": "Visit the official website of the Premier League, for all the latest Premier League news and features."
  }
}
```

## 3. Raw Model Output (Reasoning Trace)

This is the **exact raw JSON string** returned by Gemini (copied from terminal after `? REAL AI SUCCESS`). No formatting or post-processing has been applied. This satisfies the requirement for a reasoning trace / raw model output.

```
{
  "success": true,
  "factualMetrics": {
    "wordCount": 387,
    "headings": {
      "h1": 0,
      "h2": 10,
      "h3": 0
    },
    "ctaCount": 40,
    "links": {
      "internal": 74,
      "external": 40
    },
    "images": {
      "total": 26,
      "percentMissingAlt": "61.54"
    },
    "meta": {
      "title": "Premier League Football News, Fixtures, Scores & Results",
      "description": "Visit the official website of the Premier League, for all the latest Premier League news and features."
    }
  },
  "aiAnalysis": {
    "insights": {
      "seo": "The page suffers from critical on-page SEO issues, primarily the complete absence of an H1 heading, which is a major signal for search engine understanding of the page's main topic and content hierarchy. A significant portion (61.54%) of images also lack descriptive alt text, missing crucial opportunities for image search visibility and overall content context for search engines. The low word count (387 words) could be perceived as thin content, potentially impacting rankings depending on the page's intended purpose. While the meta title and description are well-optimized with relevant keywords, these foundational issues significantly undermine overall SEO performance.",
      "messaging": "Messaging clarity is severely hampered by the low content depth (387 words) combined with an overwhelming number of calls to action (40 CTAs). This creates a scenario of message dilution, where the primary purpose or value proposition of the page is obscured by too many competing directives. The absence of an H1 further contributes to this by failing to immediately anchor the user's understanding of the page's core message or topic.",
      "ux": "The user experience is significantly compromised. The lack of an H1 heading makes it difficult for users to quickly grasp the main topic and scan content effectively. The excessive number of calls to action (40 CTAs) on a relatively short page (387 words) is highly likely to cause severe cognitive overload, decision paralysis, and a cluttered visual interface, thereby hindering user engagement and task completion. Furthermore, the high percentage of images missing alt text (61.54%) presents a major accessibility barrier for screen reader users and degrades the experience if images fail to load."
    },
    "recommendations": [
      "Implement a clear and descriptive H1 heading that accurately reflects the page's primary topic. This is crucial for both SEO (content hierarchy) and UX (immediate user comprehension).",
      "Conduct a comprehensive audit of all images and prioritize adding descriptive alt text to the 61.54% currently missing it. This is essential for accessibility (screen readers) and improves image search SEO.",
      "Drastically reduce and consolidate the number of calls to action (CTAs). Prioritize key user journeys and simplify choices to prevent cognitive overload, aiming for a more focused and less cluttered user interface.",
      "Evaluate the appropriate content depth for this page's purpose. If it's intended to be an informational or primary content page, consider expanding the word count to provide more value, context, and improve SEO signals. If it's a hub page, ensure the existing content is highly impactful.",
      "Review the 40 external links to ensure relevance, quality, and proper implementation (e.g., opening in new tabs, appropriate `rel` attributes like `nofollow` or `sponsored` where applicable) to maintain user focus and site authority."
    ]
  }
}
```

## 4. Engineering Trade-offs

- Used `gemini-2.5-flash` for fast responses with free-tier friendly limits, prioritizing speed over maximum quality.
- Implemented a fallback response in `backend/ai.js` to keep the UI functional if the AI call fails (quota errors, parsing errors, or transient API issues).
- Enforced JSON-only output in the system prompt so the frontend can render reliably without extra parsing logic.

