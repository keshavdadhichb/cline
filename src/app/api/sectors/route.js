import { NextResponse } from 'next/server';
import { getCached } from '@/lib/cache';

export async function GET() {
    try {
        const newsCache = getCached('processed-news');

        if (!newsCache) {
            return NextResponse.json({ sectors: {} });
        }

        const allArticles = [
            ...(newsCache.breaking || []),
            ...(newsCache.today || []),
            ...(newsCache.global || []),
        ];

        // Group by sector
        const sectorMap = {};

        for (const article of allArticles) {
            if (!article.sectors) continue;
            for (const sector of article.sectors) {
                const name = sector.name;
                if (!name) continue;

                // Normalize sector name
                const normalized = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
                const key = normalized.toLowerCase();

                if (!sectorMap[key]) {
                    sectorMap[key] = {
                        name: normalized,
                        sentiment: 'neutral',
                        stories: 0,
                        articles: [],
                        positiveCount: 0,
                        negativeCount: 0,
                    };
                }

                sectorMap[key].stories++;
                sectorMap[key].articles.push(article);

                if (sector.impact === '+') sectorMap[key].positiveCount++;
                if (sector.impact === '-') sectorMap[key].negativeCount++;
            }
        }

        // Calculate sentiment
        const sectors = {};
        for (const [key, data] of Object.entries(sectorMap)) {
            const total = data.positiveCount + data.negativeCount;
            let sentiment = 'neutral';
            if (total > 0) {
                if (data.positiveCount > data.negativeCount) sentiment = 'positive';
                else if (data.negativeCount > data.positiveCount) sentiment = 'negative';
                else sentiment = 'mixed';
            }

            sectors[data.name] = {
                sentiment,
                stories: data.stories,
                articles: data.articles.slice(0, 5),
            };
        }

        return NextResponse.json({ sectors });
    } catch (error) {
        console.error('Sectors API error:', error);
        return NextResponse.json({ sectors: {} });
    }
}
