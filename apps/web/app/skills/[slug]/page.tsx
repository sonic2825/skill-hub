"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SectionCard } from "../../../components/section-card";
import { apiFetch } from "../../../lib/api";
import { getSelectedUser } from "../../../lib/auth";
import { SkillDetail } from "../../../lib/types";

export default function SkillDetailPage() {
  const params = useParams<{ slug: string }>();
  const [skill, setSkill] = useState<SkillDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<SkillDetail>(`/skills/${params.slug}`, {
          userEmail: getSelectedUser(),
        });
        setSkill(data);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Failed to load skill");
      }
    }

    void load();
  }, [params.slug]);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!skill) {
    return <p className="text-sm text-stone-500">Loading skill...</p>;
  }

  const latestVersion = skill.versions[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <SectionCard title={skill.name} description={skill.description}>
        <div className="flex flex-wrap gap-2 text-sm text-stone-600">
          <span className="rounded-full bg-accentSoft px-3 py-1">Team: {skill.ownerTeam}</span>
          <span className="rounded-full bg-white px-3 py-1">Status: {skill.status}</span>
          <span className="rounded-full bg-white px-3 py-1">Downloads: {skill._count.downloads}</span>
        </div>
        <div
          className="mt-6 rounded-2xl border border-line bg-white p-5 leading-7 text-stone-700"
          dangerouslySetInnerHTML={{ __html: latestVersion?.renderedHtml ?? "<p>No documentation available.</p>" }}
        />
      </SectionCard>

      <div className="grid gap-6">
        <SectionCard title="Latest version">
          {latestVersion ? (
            <div className="grid gap-3 text-sm text-stone-700">
              <p>Version: {latestVersion.version}</p>
              <p>Review: {latestVersion.reviewStatus}</p>
              <p>Published: {new Date(latestVersion.createdAt).toLocaleString()}</p>
              <button
                className="rounded-2xl bg-accent px-4 py-3 font-medium text-white"
                onClick={async () => {
                  const result = await apiFetch<{ bundleUri: string }>(`/skills/${skill.slug}/download`, {
                    userEmail: getSelectedUser(),
                  });
                  window.alert(`Bundle ready at ${result.bundleUri}`);
                }}
              >
                Download bundle
              </button>
            </div>
          ) : (
            <p className="text-sm text-stone-500">No versions found.</p>
          )}
        </SectionCard>

        <SectionCard title="Versions">
          <div className="grid gap-3">
            {skill.versions.map((version) => (
              <div key={version.id} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{version.version}</p>
                  <span className="text-xs uppercase tracking-[0.2em] text-stone-500">{version.reviewStatus}</span>
                </div>
                <p className="mt-2 text-sm text-stone-600">{version.changelog || "No changelog provided."}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
