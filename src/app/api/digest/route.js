import { NextResponse } from 'next/server';
import { getCached, setCache } from '@/lib/cache';
import { generateDigest } from '@/lib/gemini';

const CACHE_KEY = 'daily-digest';
const DIGEST_TTL = 4 * 3600000; // 4 hours

export async function GET() {
    try {
        const cached = getCached(CACHE_KEY);
        if (cached) {
            return NextResponse.json(cached);
        }

        // Get processed news from the news cache
        const newsCache = getCached('processed-news');
        let articles = [];

        if (newsCache) {
            articles = [
                ...(newsCache.breaking || []),
                ...(newsCache.today || []),
                ...(newsCache.global || []),
            ];
        }

        if (articles.length === 0) {
            // Try to fetch fresh news first
            const { fetchAllFeeds } = await import('@/lib/rss');
            const { simplifyNews } = await import('@/lib/gemini');
            const raw = await fetchAllFeeds();
            if (raw.length > 0) {
                articles = await simplifyNews(raw.slice(0, 10));
            }
        }

        if (articles.length === 0) {
            return NextResponse.json({
                date: new Date().toLocaleDateString('en-IN', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    timeZone: 'Asia/Kolkata',
                }),
                greeting: 'No news available right now. Check back in a bit.',
                top_stories: [],
                sectors_to_watch: [],
                market_mood: 'Unable to generate market analysis right now.',
                term_of_the_day: null,
            });
        }

        const digest = await generateDigest(articles);
        setCache(CACHE_KEY, digest, DIGEST_TTL);
        return NextResponse.json(digest);
    } catch (error) {
        console.error('Digest API error:', error);
        return NextResponse.json(
            {
                date: new Date().toLocaleDateString('en-IN', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    timeZone: 'Asia/Kolkata',
                }),
                greeting: 'Something went wrong loading the digest.',
                top_stories: [],
                sectors_to_watch: [],
                market_mood: 'Check back later.',
                term_of_the_day: null,
            },
            { status: 200 }
        );
    }
}
