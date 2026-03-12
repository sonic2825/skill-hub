"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "../../../components/section-card";
import { apiFetch } from "../../../lib/api";
import { getSelectedUser } from "../../../lib/auth";

interface AuditLogList {
  items: Array<{
    id: string;
    actorLabel: string;
    action: string;
    objectType: string;
    objectId: string;
    createdAt: string;
  }>;
}

export default function AuditPage() {
  const [items, setItems] = useState<AuditLogList["items"]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const result = await apiFetch<AuditLogList>("/audit-logs", { userEmail: getSelectedUser() });
        setItems(result.items);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Failed to load audit logs");
      }
    }

    void load();
  }, []);

  return (
    <SectionCard title="Audit logs" description="Admin-only log of upload, review, and download actions.">
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}
      <div className="overflow-x-auto">
        <table className="text-left text-sm">
          <thead className="border-b border-line text-stone-500">
            <tr>
              <th className="pb-3">Actor</th>
              <th className="pb-3">Action</th>
              <th className="pb-3">Object</th>
              <th className="pb-3">When</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-line/70">
                <td className="py-4">{item.actorLabel}</td>
                <td className="py-4">{item.action}</td>
                <td className="py-4">
                  {item.objectType} / {item.objectId}
                </td>
                <td className="py-4">{new Date(item.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
