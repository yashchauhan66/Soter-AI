import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildCrumbs } from "@/lib/navigation";
import { SITE_URL } from "@/lib/seo/schema";

/**
 * Enterprise in-page back navigation + SEO BreadcrumbList JSON-LD.
 */
export function Breadcrumbs({ pathname }: { pathname: string }) {
  const crumbs = buildCrumbs(pathname);

  // A single "Home" crumb is noise, and Google ignores one-item lists.
  if (crumbs.length < 2) return null;

  const parent = crumbs[crumbs.length - 2];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: crumb.name,
            item: `${SITE_URL}${crumb.path === "/" ? "" : crumb.path}`,
          })),
        }}
      />

      <nav aria-label="Breadcrumb" className="bg-[var(--bg)]">
        <div className="container-page flex items-center justify-between gap-4 pt-5 pb-1">
          <Link
            href={parent.path}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-sans text-xs font-medium text-[var(--text-muted)] shadow-[var(--shadow-1)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <ArrowLeft size={13} aria-hidden="true" className="text-[var(--accent)]" />
            <span>Back to {parent.name}</span>
          </Link>

          <ol className="hidden items-center gap-1 overflow-x-auto font-mono text-[11px] text-[var(--text-muted)] sm:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li key={crumb.path} className="flex shrink-0 items-center gap-1">
                  {index > 0 && (
                    <ChevronRight size={12} aria-hidden="true" className="shrink-0 opacity-60" />
                  )}
                  {last ? (
                    <span aria-current="page" className="font-medium text-[var(--text)]">
                      {crumb.name}
                    </span>
                  ) : (
                    <Link
                      href={crumb.path}
                      className="rounded px-1 py-0.5 transition-colors hover:text-[var(--accent)]"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
}
