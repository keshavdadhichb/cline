import { NextResponse } from 'next/server';
import { getCached } from '@/lib/cache';

const SECTORS = [
    'IT',
    'Banking',
    'Pharma',
    'Auto',
    'FMCG',
    'Metals',
    'Energy',
    'Real Estate',
    'Defence',
    'Aviation',
    'Telecom',
    'Infrastructure',
];

export async function GET() {
    try {
        const newsCache = getCached('processed_news');

        if (!newsCache || !newsCache.all) {
            return NextResponse.json(
                { error: 'No news data available. Please refresh the feed first.' },
                { status: 404 }
            );
        }

        const articles = newsCache.all;

        // Group articles by sector
        const sectorData = SECTORS.map((sectorName) => {
            const relatedArticles = articles.filter((article) =>
                article.sectors_affected?.some(
                    (sa) => sa.sector.toLowerCase() === sectorName.toLowerCase()
                )
            );

            // Calculate overall sentiment
            let positiveCount = 0;
            let negativeCount = 0;
            let neutralCount = 0;

            relatedArticles.forEach((article) => {
                article.sectors_affected?.forEach((sa) => {
                    if (sa.sector.toLowerCase() === sectorName.toLowerCase()) {
                        if (sa.impact === 'positive') positiveCount++;
                        else if (sa.impact === 'negative') negativeCount++;
                        else neutralCount++;
                    }
                });
            });

            let sentiment = 'neutral';
            if (positiveCount > negativeCount) sentiment = 'positive';
            else if (negativeCount > positiveCount) sentiment = 'negative';

            return {
                sector: sectorName,
                sentiment,
                articleCount: relatedArticles.length,
                articles: relatedArticles.slice(0, 5),
                positiveCount,
                negativeCount,
                neutralCount,
            };
        });

        // Sort by article count (most relevant first)
        sectorData.sort((a, b) => b.articleCount - a.articleCount);

        return NextResponse.json(sectorData);
    } catch (error) {
        console.error('Sectors API error:', error);
        return NextResponse.json(
            { error: 'Failed to process sector data' },
            { status: 500 }
        );
    }
}
