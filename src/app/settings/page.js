'use client';

import { useState, useEffect } from 'react';

const DEFAULT_SETTINGS = {
    sectors: ['IT', 'Banking', 'Pharma', 'Auto', 'Energy', 'Defence'],
    refreshInterval: '60',
    theme: 'dark',
    digestTime: '09:00',
};

const ALL_SECTORS = [
    'IT', 'Banking', 'Pharma', 'Auto', 'FMCG', 'Metals',
    'Energy', 'Real Estate', 'Defence', 'Aviation', 'Telecom', 'Infrastructure',
];

export default function SettingsPage() {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);

    useEffect(() => {
        const saved = localStorage.getItem('cline_settings');
        if (saved) {
            try {
                setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
            } catch {
                // ignore parse errors
            }
        }
    }, []);

    function saveSettings(newSettings) {
        setSettings(newSettings);
        localStorage.setItem('cline_settings', JSON.stringify(newSettings));
    }

    function toggleSector(sector) {
        const current = settings.sectors || [];
        const updated = current.includes(sector)
            ? current.filter((s) => s !== sector)
            : [...current, sector];
        saveSettings({ ...settings, sectors: updated });
    }

    function handleChange(key, value) {
        saveSettings({ ...settings, [key]: value });
    }

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">SETTINGS</h1>
            </div>

            <div className="settings-section">
                <h2 className="settings-section-title">Preferred Sectors</h2>
                <p className="settings-section-desc">Select the sectors you want to prioritize in your feed.</p>
                <div className="settings-grid">
                    {ALL_SECTORS.map((sector) => (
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
                <h2 className="settings-section-title">Refresh Interval</h2>
                <div className="settings-row">
                    <span className="settings-row-label">Auto-refresh every</span>
                    <select
                        className="settings-select"
                        value={settings.refreshInterval}
                        onChange={(e) => handleChange('refreshInterval', e.target.value)}
                    >
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="120">2 hours</option>
                    </select>
                </div>
            </div>

            <div className="settings-section">
                <h2 className="settings-section-title">Appearance</h2>
                <div className="settings-row">
                    <span className="settings-row-label">Theme</span>
                    <select
                        className="settings-select"
                        value={settings.theme}
                        onChange={(e) => handleChange('theme', e.target.value)}
                    >
                        <option value="dark">Dark</option>
                        <option value="light">Light (coming soon)</option>
                    </select>
                </div>
            </div>

            <div className="settings-section">
                <h2 className="settings-section-title">Digest</h2>
                <div className="settings-row">
                    <span className="settings-row-label">Morning digest time</span>
                    <select
                        className="settings-select"
                        value={settings.digestTime}
                        onChange={(e) => handleChange('digestTime', e.target.value)}
                    >
                        <option value="07:00">7:00 AM</option>
                        <option value="08:00">8:00 AM</option>
                        <option value="09:00">9:00 AM</option>
                        <option value="10:00">10:00 AM</option>
                    </select>
                </div>
            </div>
        </>
    );
}
