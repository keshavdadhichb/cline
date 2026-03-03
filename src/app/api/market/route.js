import { NextResponse } from 'next/server';

export async function GET() {
    // Using a free proxy approach for market data
    // In production, you'd use a proper market data API
    const indices = [
        { label: 'NIFTY 50', symbol: '^NSEI' },
        { label: 'SENSEX', symbol: '^BSESN' },
        { label: 'BANK NIFTY', symbol: '^NSEBANK' },
        { label: 'USD/INR', symbol: 'USDINR=X' },
    ];

    try {
        const symbols = indices.map((i) => i.symbol).join(',');
        const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols)}`;

        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
            },
            next: { revalidate: 60 },
        });

        if (!res.ok) {
            // Return fallback data if Yahoo fails
            return NextResponse.json(
                indices.map((idx) => ({
                    label: idx.label,
                    value: '--',
                    changePercent: 0,
                }))
            );
        }

        const json = await res.json();
        const quotes = json?.quoteResponse?.result || [];

        const result = indices.map((idx) => {
            const quote = quotes.find((q) => q.symbol === idx.symbol);
            if (!quote) {
                return { label: idx.label, value: '--', changePercent: 0 };
            }
            return {
                label: idx.label,
                value: quote.regularMarketPrice
                    ? quote.regularMarketPrice.toLocaleString('en-IN', {
                        maximumFractionDigits: 2,
                    })
                    : '--',
                changePercent: quote.regularMarketChangePercent
                    ? parseFloat(quote.regularMarketChangePercent.toFixed(2))
                    : 0,
            };
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error('Market API error:', error);
        return NextResponse.json(
            indices.map((idx) => ({
                label: idx.label,
                value: '--',
                changePercent: 0,
            }))
        );
    }
}
