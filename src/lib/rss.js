import Parser from 'rss-parser';

const parser = new Parser({
    timeout: 10000,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
    },
});

const RSS_FEEDS = [
    { url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms', source: 'Economic Times' },
    { url: 'https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms', source: 'ET Economy' },
    { url: 'https://www.moneycontrol.com/rss/latestnews.xml', source: 'Moneycontrol' },
    { url: 'https://www.moneycontrol.com/rss/marketreports.xml', source: 'MC Markets' },
    { url: 'https://www.livemint.com/rss/markets', source: 'Livemint' },
    { url: 'https://www.livemint.com/rss/money', source: 'Livemint Money' },
    { url: 'https://feeds.feedburner.com/ndtvprofit-latest', source: 'NDTV Profit' },
    { url: 'https://www.business-standard.com/rss/markets-106.rss', source: 'Business Standard' },
    { url: 'https://feeds.reuters.com/reuters/INbusinessNews', source: 'Reuters India' },
    { url: 'https://feeds.reuters.com/reuters/businessNews', source: 'Reuters Global' },
];

function stripHtml(html) {
    if (!html) return '';
    return html
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

function isRecentArticle(pubDate) {
    if (!pubDate) return true;
    const articleDate = new Date(pubDate);
    const now = new Date();
    const hoursDiff = (now - articleDate) / (1000 * 60 * 60);
    return hoursDiff <= 48; // Only articles from last 48 hours
}

async function fetchFeed(feedConfig) {
    try {
        const feed = await parser.parseURL(feedConfig.url);
        return (feed.items || [])
            .filter((item) => item.title && item.title.trim().length > 10)
            .filter((item) => isRecentArticle(item.pubDate || item.isoDate))
            .map((item) => ({
                title: stripHtml(item.title),
                description: stripHtml(item.contentSnippet || item.content || item.description || ''),
                link: item.link || '',
                pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
                source: feedConfig.source,
            }));
    } catch (err) {
        console.warn(`Failed to fetch ${feedConfig.source}: ${err.message}`);
        return [];
    }
}

export async function fetchAllFeeds() {
    const feedPromises = RSS_FEEDS.map((f) => fetchFeed(f));
    const feedResults = await Promise.allSettled(feedPromises);

    let results = [];
    for (const r of feedResults) {
        if (r.status === 'fulfilled') {
            results.push(...r.value);
        }
    }

    // Sort by date - most recent first
    results.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

    // Deduplicate by similar titles
    const seen = new Set();
    const deduped = [];
    for (const item of results) {
        const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 50);
        if (!seen.has(key)) {
            seen.add(key);
            deduped.push(item);
        }
    }

    return deduped.slice(0, 25);
}
