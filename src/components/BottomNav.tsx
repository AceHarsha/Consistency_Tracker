'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, CheckSquare, User } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Tasks', icon: CheckSquare },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/profile', label: 'Profile', icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[440px] -translate-x-1/2 border-t border-stone-200/90 bg-white/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-3 px-2 pt-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/' ? pathname === '/' : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`group flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-1.5 transition-all active:scale-95 ${
                isActive
                  ? 'text-teal-700'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-700'
                    : 'bg-transparent group-hover:bg-stone-100'
                }`}
              >
                <Icon
                  className="h-[20px] w-[20px]"
                  strokeWidth={isActive ? 2.4 : 2}
                />
              </span>
              <span
                className={`text-[11px] tracking-tight ${
                  isActive ? 'font-bold text-teal-800' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
