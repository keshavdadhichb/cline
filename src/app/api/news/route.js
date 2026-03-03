import { NextResponse } from 'next/server';
import { fetchAllFeeds } from '@/lib/rss';
import { simplifyNews } from '@/lib/gemini';
import { getCached, setCache } from '@/lib/cache';

const CACHE_KEY = 'processed_news';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get('refresh') === 'true';

    // Check cache first
    if (!forceRefresh) {
        const cached = getCached(CACHE_KEY);
        if (cached) {
            return NextResponse.json(cached);
        }
    }

    try {
        // Fetch raw news from RSS feeds
        const rawArticles = await fetchAllFeeds();

        if (rawArticles.length === 0) {
            return NextResponse.json({
                breaking: [],
                today: [],
                global: [],
                lastUpdated: new Date().toISOString(),
                nextUpdate: new Date(Date.now() + 3600000).toISOString(),
            });
        }

        // Process with Gemini
        const processed = await simplifyNews(rawArticles);

        // Merge processed data with raw article metadata
        const enriched = processed.map((p, i) => ({
            ...p,
            source: rawArticles[p.id]?.source || rawArticles[i]?.source || 'Unknown',
            link: rawArticles[p.id]?.link || rawArticles[i]?.link || '',
            pubDate: rawArticles[p.id]?.pubDate || rawArticles[i]?.pubDate || new Date().toISOString(),
        }));

        // Categorize
        const breaking = enriched.filter(
            (a) => a.impact_level === 'high' || a.category === 'breaking'
        );
        const global = enriched.filter(
            (a) => a.category === 'global' && a.impact_level !== 'high'
        );
        const today = enriched.filter(
            (a) =>
                !breaking.includes(a) &&
                !global.includes(a)
        );

        const result = {
            breaking,
            today,
            global,
            all: enriched,
            lastUpdated: new Date().toISOString(),
            nextUpdate: new Date(Date.now() + 3600000).toISOString(),
        };

        // Cache for 1 hour
        setCache(CACHE_KEY, result, 3600000);

        return NextResponse.json(result);
    } catch (error) {
        console.error('News API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch and process news' },
            { status: 500 }
        );
    }
}
