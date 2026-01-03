'use client';

import Link from 'next/link';

export default function PageNav() {
  const links = [
    { href: '/', label: 'Home' },
    { href: '/property/property-1', label: 'Property View' },
    { href: '/landlord', label: 'Landlord Dashboard' },
    { href: '/admin', label: 'Admin Dashboard' },
  ];

  return (
    <nav className="bg-gray-900 text-white py-3 px-4 mb-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="text-sm font-semibold">ShowRoom Demo</div>
        <div className="flex gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm px-3 py-1.5 rounded transition-colors text-gray-300 hover:text-white hover:bg-gray-800"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
