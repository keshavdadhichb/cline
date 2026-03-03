import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
    },
});

export async function simplifyNews(articles) {
    const articleList = articles
        .map(
            (a, i) =>
                `[${i}] Title: ${a.title}\nSource: ${a.source}\nCategory: ${a.category}\nDescription: ${a.description}\nDate: ${a.pubDate}`
        )
        .join('\n\n');

    const prompt = `You are a financial news analyst who explains complex news in extremely simple language for someone with zero finance knowledge. You focus on Indian stock markets.

Given these news articles, analyze each one and return a JSON array. For each article, provide:

1. "id": the index number from the input
2. "headline": a clear, concise headline (rewrite if needed for clarity)
3. "simple_summary": explain what happened in 2-3 sentences using everyday language. No jargon. Imagine explaining to a 15-year-old.
4. "why_it_matters": one paragraph explaining why an Indian investor should care about this
5. "sectors_affected": array of objects with {"sector": "sector name", "impact": "positive" | "negative" | "neutral", "stocks": ["SYMBOL1", "SYMBOL2"]}. Sectors must be from: IT, Banking, Pharma, Auto, FMCG, Metals, Energy, Real Estate, Defence, Aviation, Telecom, Infrastructure
6. "impact_level": "high" | "medium" | "low" based on how much this could affect Indian markets
7. "category": "breaking" | "markets" | "economy" | "global" | "corporate" — pick the best fit
8. "key_terms": array of objects with {"term": "word", "definition": "simple definition"} for any financial jargon mentioned

CRITICAL RULES:
- Do NOT use any emojis anywhere in any response
- Use plain, conversational English
- Be specific about which Indian stocks could be affected
- If the news is about a global event, always connect it back to how it impacts India
- Keep the simple_summary genuinely simple — no words like "volatility", "liquidity", "sentiment" without explaining them
- Return ONLY valid JSON array, no markdown formatting

Articles:
${articleList}`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = JSON.parse(text);
        return parsed;
    } catch (err) {
        console.error('Gemini simplifyNews error:', err.message);
        // Return basic processed articles as fallback
        return articles.map((a, i) => ({
            id: i,
            headline: a.title,
            simple_summary: a.description || 'Summary unavailable.',
            why_it_matters: 'Analysis temporarily unavailable.',
            sectors_affected: [],
            impact_level: 'low',
            category: a.category === 'world' ? 'global' : a.category,
            key_terms: [],
        }));
    }
}

export async function generateDigest(processedArticles) {
    const summaries = processedArticles
        .slice(0, 15)
        .map((a) => `- ${a.headline}: ${a.simple_summary}`)
        .join('\n');

    const prompt = `You are a financial news analyst creating a morning briefing for Indian market investors. Write in extremely simple, everyday language.

Based on today's news summaries below, create a daily digest. Return a JSON object with:

1. "date": today's date in "DD Month YYYY" format
2. "greeting": a short, professional one-line greeting (no emojis)
3. "top_three": array of 3 objects, each with {"title": "short title", "explanation": "2-3 sentence simple explanation connecting to Indian markets"}
4. "sectors_to_watch": array of objects with {"sector": "name", "reason": "one line why"}
5. "global_summary": a 3-4 sentence paragraph summarizing overnight global market movements and their potential India impact
6. "term_of_the_day": {"term": "financial term", "definition": "simple 2-sentence definition that anyone can understand"}
7. "market_outlook": one line simple outlook for the day

CRITICAL RULES:
- Do NOT use any emojis anywhere
- Write like you're explaining to a smart friend who knows nothing about finance
- Be specific — mention actual stock names, index levels, sector names
- Return ONLY valid JSON, no markdown

Today's news:
${summaries}`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return JSON.parse(text);
    } catch (err) {
        console.error('Gemini generateDigest error:', err.message);
        return {
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
            greeting: 'Good morning. Here is your market briefing.',
            top_three: [{ title: 'Digest temporarily unavailable', explanation: 'Please refresh in a few minutes.' }],
            sectors_to_watch: [],
            global_summary: 'Global summary temporarily unavailable.',
            term_of_the_day: { term: 'Market', definition: 'A place where stocks are bought and sold.' },
            market_outlook: 'Check back shortly for today\'s outlook.',
        };
    }
}
