'use client';

import Link from 'next/link';

function timeAgo(dateStr) {
    const now = new Date();
    const then = new Date(dateStr);
    const diffMs = now - then;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin} min ago`;
    if (diffHrs < 24) return `${diffHrs} hr ago`;
    return `${diffDays}d ago`;
}

function impactSymbol(impact) {
    if (impact === 'positive') return '+';
    if (impact === 'negative') return '-';
    return '~';
}

export default function NewsCard({ article, index }) {
    return (
        <Link href={`/article/${index}`} className="news-card" style={{ display: 'block', textDecoration: 'none' }}>
            <h3 className="news-card-headline">{article.headline}</h3>
            <p className="news-card-summary">{article.simple_summary}</p>

            {article.sectors_affected && article.sectors_affected.length > 0 && (
                <div className="news-card-sectors">
                    {article.sectors_affected.slice(0, 4).map((sector, i) => (
                        <span key={i} className="sector-tag">
                            <span>{sector.sector}</span>
                            <span className={`sector-impact ${sector.impact}`}>
                                {impactSymbol(sector.impact)}
                            </span>
                        </span>
                    ))}
                </div>
            )}

            <div className="news-card-meta">
                <span className={`impact-level ${article.impact_level}`}>
                    {article.impact_level} impact
                </span>
                <span className="news-card-time">{timeAgo(article.pubDate)}</span>
            </div>
        </Link>
    );
}
