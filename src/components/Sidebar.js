'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
    {
        href: '/',
        label: 'Feed',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 11V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7" />
                <path d="M14 11V9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                <path d="M4 15v5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-5" />
                <path d="M14 15v2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-2" />
                <line x1="2" y1="11" x2="22" y2="11" />
                <line x1="2" y1="15" x2="22" y2="15" />
            </svg>
        ),
    },
    {
        href: '/sectors',
        label: 'Sectors',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
            </svg>
        ),
    },
    {
        href: '/digest',
        label: 'Digest',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16v16H4z" />
                <line x1="8" y1="8" x2="16" y2="8" />
                <line x1="8" y1="12" x2="16" y2="12" />
                <line x1="8" y1="16" x2="12" y2="16" />
            </svg>
        ),
    },
    {
        href: '/settings',
        label: 'Settings',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
            </svg>
        ),
    },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar">
            <div className="sidebar-icon-logo">C</div>
            <div className="sidebar-logo">CLINE</div>
            <nav className="sidebar-nav">
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
                    >
                        <span className="sidebar-link-icon">{link.icon}</span>
                        <span className="sidebar-link-label">{link.label}</span>
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
