"use client";

import { FormEvent, useState } from "react";
import { SectionCard } from "../../components/section-card";
import { apiFetch } from "../../lib/api";
import { getSelectedUser } from "../../lib/auth";

export default function UploadPage() {
  const [slug, setSlug] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setMessage("Please choose a zip bundle.");
      return;
    }

    const formData = new FormData();
    formData.append("bundle", file);

    try {
      if (slug.trim()) {
        await apiFetch(`/skills/${slug}/versions`, {
          method: "POST",
          body: formData,
          userEmail: getSelectedUser(),
        });
        setMessage("Version uploaded and moved to pending review.");
      } else {
        await apiFetch("/skills", {
          method: "POST",
          body: formData,
          userEmail: getSelectedUser(),
        });
        setMessage("Skill uploaded and moved to pending review.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    }
  }

  return (
    <SectionCard title="Upload skill bundle" description="Upload a zip archive containing SKILL.md and manifest.json at the archive root.">
      <form className="grid gap-4 md:max-w-xl" onSubmit={handleSubmit}>
        <input
          className="rounded-2xl border border-line bg-white px-4 py-3"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          placeholder="Existing skill slug for version upload (optional)"
        />
        <input
          className="rounded-2xl border border-line bg-white px-4 py-3"
          type="file"
          accept=".zip"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button className="w-fit rounded-2xl bg-accent px-5 py-3 font-medium text-white" type="submit">
          Submit bundle
        </button>
        {message ? <p className="text-sm text-stone-700">{message}</p> : null}
      </form>
    </SectionCard>
  );
}
