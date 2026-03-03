import Parser from 'rss-parser';

const parser = new Parser({
    timeout: 10000,
    headers: {
        'User-Agent': 'Cline News App/1.0',
    },
});

const RSS_FEEDS = [
    {
        url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms',
        source: 'Economic Times',
        category: 'markets',
    },
    {
        url: 'https://www.moneycontrol.com/rss/marketreports.xml',
        source: 'Moneycontrol',
        category: 'markets',
    },
    {
        url: 'https://www.livemint.com/rss/markets',
        source: 'Livemint',
        category: 'markets',
    },
    {
        url: 'https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms',
        source: 'Economic Times',
        category: 'economy',
    },
    {
        url: 'https://feeds.feedburner.com/ndtvprofit-latest',
        source: 'NDTV Profit',
        category: 'business',
    },
    {
        url: 'https://www.livemint.com/rss/news',
        source: 'Livemint',
        category: 'world',
    },
    {
        url: 'https://economictimes.indiatimes.com/news/international/world-news/rssfeeds/56903495.cms',
        source: 'Economic Times',
        category: 'world',
    },
];

function stripHtml(html) {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
}

export async function fetchAllFeeds() {
    const results = [];

    const feedPromises = RSS_FEEDS.map(async (feed) => {
        try {
            const parsed = await parser.parseURL(feed.url);
            const items = (parsed.items || []).slice(0, 10).map((item) => ({
                title: stripHtml(item.title) || 'Untitled',
                description: stripHtml(item.contentSnippet || item.content || item.description || ''),
                link: item.link || '',
                pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
                source: feed.source,
                category: feed.category,
            }));
            return items;
        } catch (err) {
            console.error(`Failed to fetch RSS from ${feed.source}: ${err.message}`);
            return [];
        }
    });

    const allItems = await Promise.allSettled(feedPromises);

    for (const result of allItems) {
        if (result.status === 'fulfilled') {
            results.push(...result.value);
        }
    }

    // Sort by date, newest first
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

    return deduped.slice(0, 30); // Max 30 articles to process
}
