'use client';

import { useState, useEffect } from 'react';

const INDICES = [
    { symbol: '^NSEI', label: 'NIFTY 50' },
    { symbol: '^BSESN', label: 'SENSEX' },
    { symbol: '^NSEBANK', label: 'BANK NIFTY' },
    { symbol: 'USDINR=X', label: 'USD/INR' },
];

const DEFAULT_DATA = [
    { label: 'NIFTY 50', value: '--', change: '--', direction: 'neutral' },
    { label: 'SENSEX', value: '--', change: '--', direction: 'neutral' },
    { label: 'BANK NIFTY', value: '--', change: '--', direction: 'neutral' },
    { label: 'USD/INR', value: '--', change: '--', direction: 'neutral' },
];

export default function MarketTicker() {
    const [data, setData] = useState(DEFAULT_DATA);

    useEffect(() => {
        const fetchMarket = () => {
            fetch('/api/market')
                .then((r) => r.json())
                .then((result) => {
                    if (result && Array.isArray(result.indices)) {
                        setData(result.indices);
                    }
                })
                .catch(() => { });
        };

        fetchMarket();
        const interval = setInterval(fetchMarket, 60000);
        return () => clearInterval(interval);
    }, []);

    const items = Array.isArray(data) ? data : DEFAULT_DATA;

    return (
        <div className="market-ticker">
            {items.map((item) => (
                <div key={item.label} className="ticker-item">
                    <span className="ticker-label">{item.label}</span>
                    <span className="ticker-value">{item.value}</span>
                    <span className={`ticker-change ${item.direction === 'up' ? 'positive' : item.direction === 'down' ? 'negative' : ''}`}>
                        {item.change}
                    </span>
                </div>
            ))}
        </div>
    );
}
