import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

export async function simplifyNews(articles) {
    const articleList = articles
        .map(
            (a, i) =>
                `[${i}] Title: ${a.title}\nDescription: ${a.description || 'N/A'}\nSource: ${a.source}\nDate: ${a.pubDate}`
        )
        .join('\n\n');

    const prompt = `You are a sharp, witty Indian financial analyst who explains news like you're talking to your younger cousin who just started investing.

Your job: Take these news articles and break them down so ANYONE can understand — even if they've never opened a stock trading app.

Rules for how you explain:
- Write like you're texting a friend. Casual, clear, no jargon.
- Use desi analogies and references. ("Think of it like this — tariffs are basically like when your hostel mess increases food prices because onion prices went up. Everyone suffers.")
- If something is complicated, use a "Socho aise" or "Think of it like" analogy
- Use simple hinglish ONLY where it feels natural — don't force it. ("Market mein thoda panic hai" is fine, but keep most of it in English)
- Be funny where appropriate but NEVER at the cost of accuracy
- Explain WHY something matters for someone who has mutual funds or stocks in India
- Mention specific companies/stocks that could be affected (Reliance, TCS, HDFC, Infosys, etc.)
- NEVER use emojis. Not one. Zero. None.
- Keep summaries short — 2-3 punchy sentences max
- Headlines should be attention-grabbing but informative (not clickbait)

For each article, return this JSON structure:

[
  {
    "headline": "A clear, slightly witty headline that tells you what happened",
    "simple_summary": "2-3 sentences explaining what happened like you're telling a friend. Use an analogy if it helps.",
    "why_it_matters": "1-2 sentences on why an Indian investor should care. Be specific.",
    "sectors": [
      {"name": "Sector Name", "impact": "+" or "-" or "~", "detail": "one line on what this means for this sector"}
    ],
    "impact_level": "high" or "medium" or "low",
    "what_happened": "3-4 sentences going deeper. Use analogies. Make it crystal clear.",
    "market_impact": {
      "positive": ["Stock/fund that benefits and why in one line"],
      "negative": ["Stock/fund that could suffer and why in one line"]
    },
    "key_terms": [
      {"term": "Jargon word", "definition": "Dead simple explanation, like explaining to a 15-year-old"}
    ],
    "source": "source name from original",
    "original_link": "original URL if available"
  }
]

Here are the articles:

${articleList}

Return ONLY valid JSON array. No markdown, no backticks, no explanation outside JSON.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return parsed.map((item, idx) => ({
            ...item,
            source: item.source || articles[idx]?.source || 'Unknown',
            original_link: item.original_link || articles[idx]?.link || '#',
            pubDate: articles[idx]?.pubDate || new Date().toISOString(),
        }));
    } catch (error) {
        console.error('Gemini simplifyNews error:', error);
        return articles.map((a) => ({
            headline: a.title,
            simple_summary: a.description || 'Summary not available right now.',
            why_it_matters: 'Analysis loading...',
            sectors: [],
            impact_level: 'medium',
            what_happened: a.description || '',
            market_impact: { positive: [], negative: [] },
            key_terms: [],
            source: a.source || 'Unknown',
            original_link: a.link || '#',
            pubDate: a.pubDate || new Date().toISOString(),
        }));
    }
}

export async function generateDigest(processedArticles) {
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Kolkata',
    });

    const summaries = processedArticles
        .slice(0, 15)
        .map((a) => `- ${a.headline}: ${a.simple_summary} [Sectors: ${a.sectors?.map(s => s.name).join(', ') || 'General'}]`)
        .join('\n');

    const prompt = `You are writing a morning market briefing for young Indian investors. Today is ${dateStr}.

Here are today's top stories:
${summaries}

Write a morning digest that feels like a sharp WhatsApp message from a smart friend who reads all the business news so you don't have to.

Rules:
- Be casual, clear, and witty
- Use simple language, analogies when helpful
- Hinglish is fine where natural ("Aaj market thoda volatile lag raha hai")
- NEVER use emojis. Absolutely zero emojis.
- Be specific about Indian stocks, mutual funds, sectors
- Make it actionable — what should someone watch today?

Return this exact JSON:
{
  "date": "${dateStr}",
  "greeting": "A casual one-liner morning greeting with a hint about today's market mood",
  "top_stories": [
    {
      "title": "Catchy but informative title",
      "summary": "3-4 sentences explaining the story simply. Use analogies if it helps. Be specific about which stocks or sectors are affected."
    }
  ],
  "sectors_to_watch": [
    {
      "name": "Sector",
      "outlook": "positive/negative/mixed",
      "reason": "One clear sentence on why"
    }
  ],
  "market_mood": "2-3 sentences on overall market vibe today. What's the general sentiment?",
  "term_of_the_day": {
    "term": "A financial term from today's news",
    "definition": "Explain it like you're talking to someone who's never read a business newspaper"
  }
}

Return ONLY valid JSON. No markdown, no backticks.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Gemini digest error:', error);
        return {
            date: dateStr,
            greeting: 'Good morning. Here is what is moving markets today.',
            top_stories: processedArticles.slice(0, 3).map((a) => ({
                title: a.headline,
                summary: a.simple_summary,
            })),
            sectors_to_watch: [],
            market_mood: 'Check back later for the full analysis.',
            term_of_the_day: null,
        };
    }
}
