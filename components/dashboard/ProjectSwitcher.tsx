"use client";

import { FolderKanban } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function ProjectSwitcher({
  projects,
  selectedId,
}: {
  projects: Array<{ id: string; name: string }>;
  selectedId: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  function selectProject(projectId: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("project", projectId);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <label className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 text-xs shadow-elevation-1 transition-colors hover:border-[var(--ec-border-hover)]">
      <FolderKanban size={14} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
      <span className="text-[var(--text-muted)]">Project</span>
      <select
        id="project-switcher"
        name="project"
        aria-label="Selected project"
        className="bg-transparent pr-1 font-semibold text-[var(--text)] outline-none"
        value={selectedId}
        onChange={(event) => selectProject(event.target.value)}
      >
        {projects.map((project) => (
          <option
            className="bg-[var(--surface)] text-[var(--text)]"
            key={project.id}
            value={project.id}
          >
            {project.name}
          </option>
        ))}
      </select>
    </label>
  );
}
