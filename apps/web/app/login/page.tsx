"use client";

import { useState } from "react";
import { setSelectedUser } from "../../lib/auth";

const users = [
  { email: "viewer@example.com", role: "viewer" },
  { email: "developer@example.com", role: "developer" },
  { email: "reviewer@example.com", role: "reviewer" },
  { email: "admin@example.com", role: "admin" },
];

export default function LoginPage() {
  const [selected, setSelected] = useState(users[0].email);

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-line bg-panel p-8 shadow-card">
      <h1 className="text-2xl font-semibold">Mock login</h1>
      <p className="mt-2 text-stone-600">Choose one of the seeded users to simulate a local session.</p>
      <div className="mt-6 grid gap-3">
        {users.map((user) => (
          <label key={user.email} className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3">
            <div>
              <p className="font-medium">{user.email}</p>
              <p className="text-sm capitalize text-stone-500">{user.role}</p>
            </div>
            <input
              checked={selected === user.email}
              onChange={() => setSelected(user.email)}
              type="radio"
              name="mock-user"
            />
          </label>
        ))}
      </div>
      <button
        className="mt-6 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white"
        onClick={() => {
          setSelectedUser(selected);
          window.location.href = "/skills";
        }}
      >
        Continue
      </button>
    </div>
  );
}
