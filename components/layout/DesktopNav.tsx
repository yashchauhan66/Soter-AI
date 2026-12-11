"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { PRIMARY_NAV, activeSectionLabel, navCurrent, type NavSection } from "@/lib/navigation";

const CLOSE_DELAY_MS = 140;

export function DesktopNav() {
  const pathname = usePathname();
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const idPrefix = useId();

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const close = useCallback(() => {
    setOpenLabel(null);
    setPinned(false);
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    if (pinned) return;
    closeTimer.current = setTimeout(() => setOpenLabel(null), CLOSE_DELAY_MS);
  }, [cancelClose, pinned]);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (openLabel !== null) {
      setOpenLabel(null);
      setPinned(false);
    }
  }

  useEffect(() => cancelClose, [cancelClose]);

  useEffect(() => {
    if (!openLabel) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openLabel, close]);

  const activeLabel = activeSectionLabel(pathname);

  const itemClass = (active: boolean, open = false) =>
    `inline-flex items-center gap-1 rounded-md px-3 py-2 font-sans text-[0.875rem] font-medium tracking-[-0.01em] transition-colors ${
      open || active
        ? "bg-[var(--surface-2)] text-[var(--text)] font-semibold"
        : "text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
    }`;

  return (
    <div
      ref={containerRef}
      className="hidden lg:flex lg:items-center"
      onMouseLeave={scheduleClose}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
      }}
    >
      <nav aria-label="Main" className="flex items-center gap-1">
        {PRIMARY_NAV.map((section) => {
          if (section.href) {
            return (
              <Link
                key={section.label}
                href={section.href}
                aria-current={navCurrent(pathname, section.href)}
                onMouseEnter={() => {
                  cancelClose();
                  close();
                }}
                className={itemClass(activeLabel === section.label)}
              >
                {section.label}
              </Link>
            );
          }

          const panelId = `${idPrefix}-${section.label.toLowerCase()}`;
          const open = openLabel === section.label;

          return (
            <div key={section.label} className="static">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => {
                  cancelClose();
                  if (open && pinned) {
                    close();
                  } else {
                    setOpenLabel(section.label);
                    setPinned(true);
                  }
                }}
                onMouseEnter={() => {
                  cancelClose();
                  if (openLabel !== section.label) setPinned(false);
                  setOpenLabel(section.label);
                }}
                onFocus={() => {
                  cancelClose();
                  if (openLabel !== section.label) setPinned(false);
                  setOpenLabel(section.label);
                }}
                className={itemClass(activeLabel === section.label, open)}
              >
                {section.label}
                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className={`text-[var(--text-muted)] transition-transform duration-150 ${open ? "rotate-180 text-[var(--text)]" : ""}`}
                />
              </button>

              <MegaPanel
                id={panelId}
                section={section}
                open={open}
                onMouseEnter={cancelClose}
                onNavigate={close}
              />
            </div>
          );
        })}
      </nav>
    </div>
  );
}

function MegaPanel({
  id,
  section,
  open,
  onMouseEnter,
  onNavigate,
}: {
  id: string;
  section: NavSection;
  open: boolean;
  onMouseEnter: () => void;
  onNavigate: () => void;
}) {
  const hasFeature = Boolean(section.feature);

  return (
    <div
      id={id}
      hidden={!open}
      onMouseEnter={onMouseEnter}
      className={`fixed inset-x-0 top-16 z-50 mx-auto pt-2.5 ${
        hasFeature ? "w-[min(860px,calc(100vw-2rem))]" : "w-[min(560px,calc(100vw-2rem))]"
      }`}
    >
      <div
        className={`animate-slide-down grid max-h-[calc(100dvh-5.5rem)] overflow-y-auto overflow-x-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_48px_-12px_rgba(15,23,42,0.22),0_4px_12px_-2px_rgba(15,23,42,0.08)] ${
          hasFeature ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_236px]" : "grid-cols-2"
        }`}
      >
        {section.groups?.map((group, idx) => (
          <div
            key={group.label}
            className={`p-4 ${idx > 0 ? "border-l border-[var(--border)]" : ""}`}
          >
            <div className="px-2 pb-2">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                {group.label}
              </p>
              {group.caption && (
                <p className="mt-0.5 font-sans text-[11.5px] text-[var(--text-muted)]">{group.caption}</p>
              )}
            </div>

            <ul className="mt-1 space-y-0.5">
              {group.links.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onNavigate}
                      tabIndex={open ? 0 : -1}
                      className="group flex items-start gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-[var(--surface-2)]"
                    >
                      {Icon && (
                        <span
                          aria-hidden="true"
                          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]"
                        >
                          <Icon size={14} strokeWidth={1.9} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-sans text-[13px] font-semibold leading-tight text-[var(--text)] group-hover:text-[var(--accent)]">
                          <span className="truncate">{link.label}</span>
                          {link.tag && (
                            <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              {link.tag}
                            </span>
                          )}
                        </span>
                        {link.desc && (
                          <span className="mt-0.5 block font-sans text-[11.5px] leading-4 text-[var(--text-muted)]">
                            {link.desc}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {section.feature && (
          <Link
            href={section.feature.href}
            onClick={onNavigate}
            tabIndex={open ? 0 : -1}
            className="group flex flex-col justify-between border-l border-zinc-800 bg-zinc-950 p-5 transition-colors hover:bg-zinc-900"
          >
            <div>
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F29A6F]">
                {section.feature.eyebrow}
              </p>
              <p className="mt-2 font-display text-[16px] font-semibold leading-snug tracking-[-0.02em] text-zinc-50">
                {section.feature.title}
              </p>
              <p className="mt-2 font-sans text-[12px] leading-5 text-zinc-400">
                {section.feature.copy}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11.5px] font-semibold text-[#F29A6F] group-hover:text-[#F5B290]">
              {section.feature.cta}
              <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
