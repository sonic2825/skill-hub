"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "../../components/section-card";
import { apiFetch } from "../../lib/api";
import { getSelectedUser } from "../../lib/auth";

interface PendingReviewItem {
  id: string;
  version: string;
  createdAt: string;
  skill: { name: string; slug: string };
  createdBy: { email: string };
}

export default function ReviewsPage() {
  const [items, setItems] = useState<PendingReviewItem[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const result = await apiFetch<PendingReviewItem[]>("/reviews/pending", { userEmail: getSelectedUser() });
      setItems(result);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load reviews");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function act(id: string, action: "approve" | "reject") {
    await apiFetch(`/reviews/${id}/${action}`, {
      method: "POST",
      body: JSON.stringify({ comment: `${action}d in MVP dashboard` }),
      userEmail: getSelectedUser(),
    });
    setMessage(`Review ${action}d.`);
    await load();
  }

  return (
    <SectionCard title="Pending reviews" description="Reviewer and admin users can move versions through the approval workflow.">
      {message ? <p className="mb-4 text-sm text-stone-700">{message}</p> : null}
      <div className="grid gap-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">
                  {item.skill.name} v{item.version}
                </p>
                <p className="text-sm text-stone-600">
                  Submitted by {item.createdBy.email} on {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-3">
                <button className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white" onClick={() => void act(item.id, "approve")}>
                  Approve
                </button>
                <button className="rounded-full border border-line px-4 py-2 text-sm font-medium" onClick={() => void act(item.id, "reject")}>
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 ? <p className="text-sm text-stone-500">No pending reviews.</p> : null}
      </div>
    </SectionCard>
  );
}
