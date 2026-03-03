'use client';

import { useState, useEffect } from 'react';
import NewsCard from '@/components/NewsCard';

const SECTORS = [
    'IT', 'Banking', 'Pharma', 'Auto', 'FMCG', 'Metals',
    'Energy', 'Real Estate', 'Defence', 'Aviation', 'Telecom', 'Infrastructure',
];

export default function SectorsPage() {
    const [sectorData, setSectorData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expandedSector, setExpandedSector] = useState(null);

    useEffect(() => {
        fetch('/api/sectors')
            .then((r) => r.json())
            .then((data) => setSectorData(data))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const getSectorInfo = (name) => {
        if (!sectorData?.sectors) return { sentiment: 'neutral', stories: 0, articles: [] };
        const key = name.toLowerCase();
        const match = Object.entries(sectorData.sectors).find(
            ([k]) => k.toLowerCase() === key || k.toLowerCase().includes(key) || key.includes(k.toLowerCase())
        );
        return match ? match[1] : { sentiment: 'neutral', stories: 0, articles: [] };
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title"><span className="page-title-accent">cline</span> / sectors</h1>
            </div>

            {loading ? (
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <span className="loading-text">loading sector data</span>
                </div>
            ) : (
                <table className="sector-table">
                    <thead>
                        <tr>
                            <th>Sector</th>
                            <th>Sentiment</th>
                            <th>Stories</th>
                        </tr>
                    </thead>
                    <tbody>
                        {SECTORS.map((sector) => {
                            const info = getSectorInfo(sector);
                            const isExpanded = expandedSector === sector;
                            return (
                                <tr key={sector}>
                                    <td colSpan={isExpanded ? 3 : undefined}>
                                        <div
                                            onClick={() => setExpandedSector(isExpanded ? null : sector)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {!isExpanded && sector}
                                            {isExpanded && (
                                                <div className="sector-expanded">
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                                        <strong>{sector}</strong>
                                                        <span className={`sector-sentiment ${info.sentiment}`}>{info.sentiment}</span>
                                                    </div>
                                                    {info.summary && (
                                                        <div className="sector-expanded-summary">{info.summary}</div>
                                                    )}
                                                    {info.articles && info.articles.length > 0 ? (
                                                        info.articles.map((article, i) => (
                                                            <NewsCard key={i} article={article} index={i} />
                                                        ))
                                                    ) : (
                                                        <p className="text-small">No stories in this sector right now.</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    {!isExpanded && (
                                        <>
                                            <td>
                                                <span className={`sector-sentiment ${info.sentiment}`}>{info.sentiment}</span>
                                            </td>
                                            <td>{info.stories || 0}</td>
                                        </>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}
