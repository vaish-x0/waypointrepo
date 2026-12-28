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
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "dark" || attr === "light") {
        setTheme(attr);
      } else {
        const saved = window.localStorage.getItem("waypoint-theme");
        if (saved === "dark" || saved === "light") {
          setTheme(saved);
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
          setTheme("dark");
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  function handleToggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      document.documentElement.setAttribute("data-theme", nextTheme);
      window.localStorage.setItem("waypoint-theme", nextTheme);
    } catch {
      // Ignore storage access errors
    }
  }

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
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="1.5"
              y="1.5"
              width="17"
              height="17"
              rx="5"
              stroke="var(--primary)"
              strokeWidth="1.5"
              fill="var(--primary-bg)"
            />
            <path
              d="M5.5 13L8.8 9.2L11.3 11.4L14.5 7"
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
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
          <button
            type="button"
            className="theme-toggle"
            aria-label="Toggle color theme"
            onClick={handleToggleTheme}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="3.6" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M10 2.5V4.2M10 15.8V17.5M2.5 10H4.2M15.8 10H17.5M4.7 4.7L5.9 5.9M14.1 14.1L15.3 15.3M15.3 4.7L14.1 5.9M5.9 14.1L4.7 15.3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M15.8 12.6A6.3 6.3 0 0 1 7.4 4.2A6.5 6.5 0 1 0 15.8 12.6Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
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
