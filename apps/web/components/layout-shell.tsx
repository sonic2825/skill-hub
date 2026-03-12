"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { getSelectedUser, setSelectedUser } from "../lib/auth";

const users = [
  "viewer@example.com",
  "developer@example.com",
  "reviewer@example.com",
  "admin@example.com",
];

const navItems = [
  { href: "/skills", label: "Skills" },
  { href: "/upload", label: "Upload" },
  { href: "/reviews", label: "Reviews" },
  { href: "/admin/audit", label: "Audit" },
];

export function LayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState("viewer@example.com");

  useEffect(() => {
    setUserEmail(getSelectedUser());
  }, []);

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-panel/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <Link href="/skills" className="text-xl font-semibold tracking-tight">
              private-skill-hub
            </Link>
            <p className="text-sm text-stone-600">Internal skill registry for AI agent bundles</p>
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden gap-2 md:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-sm ${
                    pathname.startsWith(item.href) ? "bg-accent text-white" : "bg-white text-stone-700"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <select
              value={userEmail}
              onChange={(event) => {
                setSelectedUser(event.target.value);
                setUserEmail(event.target.value);
                window.location.reload();
              }}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm"
            >
              {users.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
