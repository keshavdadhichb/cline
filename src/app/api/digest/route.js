import { NextResponse } from 'next/server';
import { generateDigest } from '@/lib/gemini';
import { getCached, setCache } from '@/lib/cache';

const DIGEST_CACHE_KEY = 'daily_digest';

export async function GET() {
    // Check cache — digest is valid for the whole day
    const cached = getCached(DIGEST_CACHE_KEY);
    if (cached) {
        return NextResponse.json(cached);
    }

    try {
        // Get the processed news from the news cache
        const newsCache = getCached('processed_news');

        if (!newsCache || !newsCache.all || newsCache.all.length === 0) {
            return NextResponse.json(
                { error: 'No news data available. Please refresh the feed first.' },
                { status: 404 }
            );
        }

        const digest = await generateDigest(newsCache.all);

        // Cache for 12 hours
        setCache(DIGEST_CACHE_KEY, digest, 43200000);

        return NextResponse.json(digest);
    } catch (error) {
        console.error('Digest API error:', error);
        return NextResponse.json(
            { error: 'Failed to generate digest' },
            { status: 500 }
        );
    }
}
