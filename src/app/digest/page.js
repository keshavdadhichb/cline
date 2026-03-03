'use client';

import { useState, useEffect } from 'react';

export default function DigestPage() {
    const [digest, setDigest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('/api/digest')
            .then((r) => r.json())
            .then((data) => {
                if (data.error) throw new Error(data.error);
                setDigest(data);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div>
                <div className="page-header">
                    <h1 className="page-title"><span className="page-title-accent">cline</span> / digest</h1>
                </div>
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <span className="loading-text">generating your morning briefing</span>
                </div>
            </div>
        );
    }

    if (error || !digest) {
        return (
            <div>
                <div className="page-header">
                    <h1 className="page-title"><span className="page-title-accent">cline</span> / digest</h1>
                </div>
                <div className="empty-state">
                    <p className="empty-state-title">Could not load digest</p>
                    <p className="empty-state-desc">{error || 'Please try again later.'}</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="digest-header">
                <h1 className="digest-title">Morning Briefing</h1>
                <div className="digest-date">{digest.date}</div>
            </div>

            {digest.greeting && (
                <div className="digest-greeting">{digest.greeting}</div>
            )}

            {/* Top Stories */}
            {digest.top_stories && digest.top_stories.length > 0 && (
                <div className="digest-section">
                    <h2 className="digest-section-title">What You Need to Know</h2>
                    {digest.top_stories.map((story, i) => (
                        <div key={i} className="digest-item">
                            <div className="digest-item-number">{String(i + 1).padStart(2, '0')}</div>
                            <h3 className="digest-item-title">{story.title}</h3>
                            <p className="digest-item-body">{story.summary}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Sectors to Watch */}
            {digest.sectors_to_watch && digest.sectors_to_watch.length > 0 && (
                <div className="digest-section">
                    <h2 className="digest-section-title">Sectors to Watch</h2>
                    {digest.sectors_to_watch.map((sector, i) => (
                        <div key={i} className="digest-sector-item">
                            <span className="digest-sector-name">{sector.name}</span>
                            <span className="digest-sector-reason">{sector.reason}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Market Mood */}
            {digest.market_mood && (
                <div className="digest-section">
                    <h2 className="digest-section-title">Market Mood</h2>
                    <p className="digest-item-body">{digest.market_mood}</p>
                </div>
            )}

            {/* Term of the Day */}
            {digest.term_of_the_day && (
                <div className="digest-section">
                    <h2 className="digest-section-title">Term of the Day</h2>
                    <div className="digest-item">
                        <p className="digest-term-word">{digest.term_of_the_day.term}</p>
                        <p className="digest-term-def">{digest.term_of_the_day.definition}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
