const axios = require('axios');
const cheerio = require('cheerio');

async function scrapeUrl(url) {
    const { data } = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const $ = cheerio.load(data);

    // 1. Factual Metrics Extraction [cite: 17]
    const text = $('body').text();
    const wordCount = text.split(/\s+/).filter(w => w.length > 0).length; // [cite: 18]

    const images = $('img');
    const imagesMissingAlt = images.filter((i, el) => !$(el).attr('alt')).length;

    return {
        wordCount,
        headings: {
            h1: $('h1').length, // [cite: 19]
            h2: $('h2').length,
            h3: $('h3').length
        },
        ctaCount: $('button, a.btn, a.button').length, // [cite: 20]
        links: {
            internal: $('a[href^="/"], a[href^="' + url + '"]').length,
            external: $('a[href^="http"]').not('[href^="' + url + '"]').length
        },
        images: {
            total: images.length, // [cite: 21]
            percentMissingAlt: images.length > 0 
                ? ((imagesMissingAlt / images.length) * 100).toFixed(2) 
                : 0 // [cite: 22]
        },
        meta: {
            title: $('title').text(), // [cite: 23]
            description: $('meta[name="description"]').attr('content') || "Missing"
        }
    };
}

module.exports = { scrapeUrl };