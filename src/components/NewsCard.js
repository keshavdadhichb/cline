import Link from 'next/link';

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 172800) return 'yesterday';
    return `${Math.floor(diff / 86400)}d ago`;
}

export default function NewsCard({ article, index }) {
    const impactClass = article.impact_level === 'high' ? 'high' : article.impact_level === 'medium' ? 'medium' : 'low';

    return (
        <Link href={`/article/${index}`} className="news-card">
            <div className="news-card-number">{String(index + 1).padStart(2, '0')}</div>
            <h3 className="news-card-headline">{article.headline}</h3>
            <p className="news-card-summary">{article.simple_summary}</p>
            {Array.isArray(article.sectors) && article.sectors.length > 0 && (
                <div className="news-card-sectors">
                    {article.sectors.slice(0, 4).map((s, i) => (
                        <span key={i} className="sector-tag">
                            {s.name}
                            <span className={`sector-impact ${s.impact === '+' ? 'positive' : s.impact === '-' ? 'negative' : 'neutral'}`}>
                                {s.impact}
                            </span>
                        </span>
                    ))}
                </div>
            )}
            <div className="news-card-meta">
                <span className={`impact-level ${impactClass}`}>{article.impact_level}</span>
                <span className="news-card-source">{article.source}</span>
                <span className="news-card-time">{timeAgo(article.pubDate)}</span>
            </div>
        </Link>
    );
}
