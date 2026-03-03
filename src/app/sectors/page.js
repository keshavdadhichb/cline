'use client';

import { useState, useEffect } from 'react';
import NewsCard from '@/components/NewsCard';

export default function SectorsPage() {
    const [sectors, setSectors] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expandedSector, setExpandedSector] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchSectors() {
            try {
                const res = await fetch('/api/sectors');
                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error || 'Failed to load sectors');
                }
                const data = await res.json();
                setSectors(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchSectors();
    }, []);

    function toggleSector(sectorName) {
        setExpandedSector(expandedSector === sectorName ? null : sectorName);
    }

    function sentimentLabel(sentiment) {
        if (sentiment === 'positive') return 'Positive';
        if (sentiment === 'negative') return 'Negative';
        return 'Neutral';
    }

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">SECTORS</h1>
            </div>

            {loading && (
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <span className="loading-text">Loading sector data</span>
                </div>
            )}

            {error && (
                <div className="empty-state">
                    <p className="empty-state-title">No sector data available</p>
                    <p className="empty-state-desc">{error}</p>
                </div>
            )}

            {sectors && (
                <>
                    <table className="sector-table">
                        <thead>
                            <tr>
                                <th>Sector</th>
                                <th>Sentiment</th>
                                <th>Stories</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sectors.map((sector) => (
                                <tr key={sector.sector} onClick={() => toggleSector(sector.sector)}>
                                    <td style={{ fontWeight: 500 }}>{sector.sector}</td>
                                    <td>
                                        <span className={`sector-sentiment ${sector.sentiment}`}>
                                            {sentimentLabel(sector.sentiment)}
                                        </span>
                                    </td>
                                    <td>{sector.articleCount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {expandedSector && (
                        <div className="sector-expanded">
                            <div className="section-header" style={{ marginTop: 'var(--space-lg)' }}>
                                <span className="section-label">{expandedSector}</span>
                            </div>

                            {sectors
                                .find((s) => s.sector === expandedSector)
                                ?.articles.map((article, i) => (
                                    <NewsCard key={i} article={article} index={`sector-${i}`} />
                                ))}

                            {sectors.find((s) => s.sector === expandedSector)?.articleCount === 0 && (
                                <div className="empty-state" style={{ padding: 'var(--space-xl) 0' }}>
                                    <p className="empty-state-desc">No news for this sector right now</p>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </>
    );
}
