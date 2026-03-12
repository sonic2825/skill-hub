"use client";

import { FormEvent, useEffect, useState } from "react";
import { SectionCard } from "../../components/section-card";
import { SkillTable } from "../../components/skill-table";
import { apiFetch } from "../../lib/api";
import { getSelectedUser } from "../../lib/auth";
import { SkillListItem } from "../../lib/types";

interface SkillListResponse {
  items: SkillListItem[];
  total: number;
  page: number;
  pageSize: number;
}

export default function SkillsPage() {
  const [items, setItems] = useState<SkillListItem[]>([]);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadSkills() {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (tag) params.set("tag", tag);
    if (status) params.set("status", status);
    const result = await apiFetch<SkillListResponse>(`/skills?${params.toString()}`, {
      userEmail: getSelectedUser(),
    });
    setItems(result.items);
    setLoading(false);
  }

  useEffect(() => {
    void loadSkills();
  }, []);

  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-line bg-panel p-8 shadow-card">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Registry</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Team skills, reviewed and ready to use</h1>
        <p className="mt-3 max-w-3xl text-stone-600">
          Search skill bundles, inspect documentation, and move new versions through a lightweight internal review flow.
        </p>
      </section>

      <SectionCard title="Search and filter" description="Keyword search uses PostgreSQL full-text search in the API for the MVP.">
        <form
          className="grid gap-3 md:grid-cols-4"
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            void loadSkills();
          }}
        >
          <input
            className="rounded-2xl border border-line bg-white px-4 py-3"
            placeholder="Search skills"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <input
            className="rounded-2xl border border-line bg-white px-4 py-3"
            placeholder="Filter by tag"
            value={tag}
            onChange={(event) => setTag(event.target.value)}
          />
          <select className="rounded-2xl border border-line bg-white px-4 py-3" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="pending_review">Pending review</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>
          <button className="rounded-2xl bg-accent px-4 py-3 font-medium text-white" type="submit">
            Apply
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Skills" description={loading ? "Loading skill catalog..." : `${items.length} results`}>
        {loading ? <p className="text-sm text-stone-500">Loading...</p> : <SkillTable items={items} />}
      </SectionCard>
    </div>
  );
}
