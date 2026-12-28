"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../lib/api.ts";
import type { AuthUserDTO } from "../lib/api.ts";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/goals", label: "Goals" },
  { href: "/simulator", label: "Simulator" },
  { href: "/inbox", label: "Inbox" },
  { href: "/onboarding", label: "Profile" },
  { href: "/demo", label: "Demo" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/markets", label: "Markets" },
  { href: "/play", label: "Play" },
  { href: "/planner", label: "Planner" },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUserDTO | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .me()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
      router.push("/");
      router.refresh();
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-dot" aria-hidden="true" />
          Waypoint
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={`nav-link${active ? " active" : ""}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          {checked && user ? (
            <>
              <span className="muted" style={{ fontSize: "0.84rem" }}>
                {user.fullName || user.email}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/auth" className="btn btn-secondary btn-sm">
                Log in
              </Link>
              <Link href="/auth?mode=signup" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
