'use client';

import { useState, useEffect } from 'react';

const INDICES = [
    { label: 'NIFTY 50', symbol: '^NSEI' },
    { label: 'SENSEX', symbol: '^BSESN' },
    { label: 'BANK NIFTY', symbol: '^NSEBANK' },
    { label: 'USD/INR', symbol: 'USDINR=X' },
];

export default function MarketTicker() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMarketData();
        const interval = setInterval(fetchMarketData, 60000); // refresh every 60s
        return () => clearInterval(interval);
    }, []);

    async function fetchMarketData() {
        try {
            const res = await fetch('/api/market');
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (err) {
            console.error('Market data fetch failed:', err);
        } finally {
            setLoading(false);
        }
    }

    if (loading || !data) {
        return (
            <div className="market-ticker">
                {INDICES.map((idx) => (
                    <div key={idx.symbol} className="ticker-item">
                        <span className="ticker-label">{idx.label}</span>
                        <span className="ticker-value" style={{ opacity: 0.3 }}>--</span>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="market-ticker">
            {data.map((item) => (
                <div key={item.label} className="ticker-item">
                    <span className="ticker-label">{item.label}</span>
                    <span className="ticker-value">{item.value}</span>
                    <span className={`ticker-change ${item.changePercent >= 0 ? 'positive' : 'negative'}`}>
                        {item.changePercent >= 0 ? '+' : ''}{item.changePercent}%
                    </span>
                </div>
            ))}
        </div>
    );
}
