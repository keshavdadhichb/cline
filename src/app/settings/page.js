'use client';

import { useState, useEffect } from 'react';

const SECTORS = [
    'IT', 'Banking', 'Pharma', 'Auto', 'FMCG', 'Metals',
    'Energy', 'Real Estate', 'Defence', 'Aviation', 'Telecom', 'Infrastructure',
];

const INTERVALS = [
    { value: 1800000, label: '30 min' },
    { value: 3600000, label: '1 hour' },
    { value: 7200000, label: '2 hours' },
    { value: 14400000, label: '4 hours' },
];

const DIGEST_TIMES = [
    { value: '7:00 AM', label: '7:00 AM' },
    { value: '8:00 AM', label: '8:00 AM' },
    { value: '9:00 AM', label: '9:00 AM' },
    { value: '10:00 AM', label: '10:00 AM' },
];

export default function SettingsPage() {
    const [settings, setSettings] = useState({
        sectors: ['IT', 'Banking', 'Pharma', 'Auto', 'Energy', 'Defence'],
        refreshInterval: 3600000,
        theme: 'dark',
        digestTime: '9:00 AM',
    });

    useEffect(() => {
        const saved = localStorage.getItem('cline-settings');
        if (saved) {
            try {
                setSettings(JSON.parse(saved));
            } catch { }
        }
    }, []);

    const save = (updated) => {
        setSettings(updated);
        localStorage.setItem('cline-settings', JSON.stringify(updated));
    };

    const toggleSector = (sector) => {
        const current = settings.sectors || [];
        const updated = current.includes(sector)
            ? current.filter((s) => s !== sector)
            : [...current, sector];
        save({ ...settings, sectors: updated });
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title"><span className="page-title-accent">cline</span> / config</h1>
            </div>

            <div className="settings-section">
                <h2 className="settings-section-title">preferred sectors</h2>
                <p className="settings-section-desc">Select the sectors you want to prioritize in your feed.</p>
                <div className="settings-grid">
                    {SECTORS.map((sector) => (
                        <button
                            key={sector}
                            className={`settings-chip ${settings.sectors?.includes(sector) ? 'active' : ''}`}
                            onClick={() => toggleSector(sector)}
                        >
                            {sector}
                        </button>
                    ))}
                </div>
            </div>

            <div className="settings-section">
                <h2 className="settings-section-title">refresh interval</h2>
                <div className="settings-row">
                    <span className="settings-row-label">Auto-refresh every</span>
                    <select
                        className="settings-select"
                        value={settings.refreshInterval}
                        onChange={(e) => save({ ...settings, refreshInterval: parseInt(e.target.value) })}
                    >
                        {INTERVALS.map((i) => (
                            <option key={i.value} value={i.value}>{i.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="settings-section">
                <h2 className="settings-section-title">digest</h2>
                <div className="settings-row">
                    <span className="settings-row-label">Morning digest time</span>
                    <select
                        className="settings-select"
                        value={settings.digestTime}
                        onChange={(e) => save({ ...settings, digestTime: e.target.value })}
                    >
                        {DIGEST_TIMES.map((t) => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
}
