import Link from "next/link";
import { SkillListItem } from "../lib/types";

export function SkillTable({ items }: { items: SkillListItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="text-left text-sm">
        <thead className="border-b border-line text-stone-500">
          <tr>
            <th className="pb-3">Name</th>
            <th className="pb-3">Team</th>
            <th className="pb-3">Status</th>
            <th className="pb-3">Tags</th>
            <th className="pb-3">Downloads</th>
            <th className="pb-3">Updated</th>
          </tr>
        </thead>
        <tbody>
          {items.map((skill) => (
            <tr key={skill.id} className="border-b border-line/70 align-top">
              <td className="py-4">
                <Link href={`/skills/${skill.slug}`} className="font-medium text-accent">
                  {skill.name}
                </Link>
                <p className="mt-1 max-w-sm text-stone-600">{skill.description}</p>
              </td>
              <td className="py-4">{skill.ownerTeam}</td>
              <td className="py-4 capitalize">{skill.status.replaceAll("_", " ")}</td>
              <td className="py-4">{skill.tags.map((entry) => entry.tag.name).join(", ") || "-"}</td>
              <td className="py-4">{skill._count.downloads}</td>
              <td className="py-4">{new Date(skill.updatedAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
