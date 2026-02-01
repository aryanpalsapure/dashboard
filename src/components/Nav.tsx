"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/live-logs", label: "Live Logs" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="h-12 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center px-4 gap-6">
      <Link
        href="/dashboard"
        className="font-semibold text-[var(--accent)] hover:underline"
      >
        Log Analysis
      </Link>
      <div className="flex gap-4">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`text-sm ${
              pathname === href || pathname?.startsWith(href + "/")
                ? "text-white font-medium"
                : "text-[var(--text-muted)] hover:text-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
