import { NextResponse } from 'next/server';

const INDICES = [
    { symbol: '^NSEI', label: 'NIFTY 50' },
    { symbol: '^BSESN', label: 'SENSEX' },
    { symbol: '^NSEBANK', label: 'BANK NIFTY' },
    { symbol: 'USDINR=X', label: 'USD/INR' },
];

async function fetchFromGoogleFinance(symbol) {
    try {
        const googleSymbol = symbol
            .replace('^NSEI', 'NIFTY_50:INDEXNSE')
            .replace('^BSESN', 'SENSEX:INDEXBOM')
            .replace('^NSEBANK', 'NIFTY_BANK:INDEXNSE')
            .replace('USDINR=X', 'USD-INR');

        const url = `https://www.google.com/finance/quote/${googleSymbol}`;
        const resp = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
            },
            signal: AbortSignal.timeout(5000),
        });
        const html = await resp.text();

        const priceMatch = html.match(/data-last-price="([^"]+)"/);
        const changeMatch = html.match(/data-last-normal-market-timestamp-value="[^"]*"[^>]*>[^<]*<\/div>[^<]*<div[^>]*>([^<]+)</);
        const pctMatch = html.match(/data-change-percent="([^"]+)"/);

        if (priceMatch) {
            const price = parseFloat(priceMatch[1]);
            const pct = pctMatch ? parseFloat(pctMatch[1]) : 0;
            const isUsd = symbol === 'USDINR=X';

            return {
                value: isUsd ? price.toFixed(2) : price.toLocaleString('en-IN', { maximumFractionDigits: 0 }),
                change: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
                direction: pct > 0 ? 'up' : pct < 0 ? 'down' : 'neutral',
            };
        }
    } catch (e) {
        // silent fail
    }
    return null;
}

async function fetchFromYahoo(symbol) {
    try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;
        const resp = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
            },
            signal: AbortSignal.timeout(5000),
        });
        const data = await resp.json();
        const meta = data?.chart?.result?.[0]?.meta;

        if (meta) {
            const price = meta.regularMarketPrice;
            const prevClose = meta.chartPreviousClose || meta.previousClose;
            const change = prevClose ? ((price - prevClose) / prevClose) * 100 : 0;
            const isUsd = symbol === 'USDINR=X';

            return {
                value: isUsd ? price.toFixed(2) : price.toLocaleString('en-IN', { maximumFractionDigits: 0 }),
                change: `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`,
                direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
            };
        }
    } catch (e) {
        // silent fail
    }
    return null;
}

export async function GET() {
    const results = await Promise.all(
        INDICES.map(async (idx) => {
            let data = await fetchFromYahoo(idx.symbol);
            if (!data) {
                data = await fetchFromGoogleFinance(idx.symbol);
            }
            return {
                label: idx.label,
                value: data?.value || '--',
                change: data?.change || '--',
                direction: data?.direction || 'neutral',
            };
        })
    );

    return NextResponse.json(
        { indices: results, updated: new Date().toISOString() },
        {
            headers: {
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
            },
        }
    );
}
