'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DemoNav() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Home' },
    { href: '/property/property-1', label: 'Property (Tenant View)' },
    { href: '/landlord', label: 'Landlord Dashboard' },
    { href: '/admin', label: 'Admin Dashboard' },
  ];

  return (
    <div className="bg-gray-900 text-white py-2 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="text-xs text-gray-400">Demo Navigation:</div>
        <div className="flex gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm px-3 py-1 rounded transition-colors ${
                pathname === link.href
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

