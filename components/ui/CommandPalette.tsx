"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

export interface CommandItem {
  label: string;
  section: string;
  href: string;
}

const DEFAULT_COMMANDS: CommandItem[] = [
  { label: "Live Playground", section: "Product", href: "/playground" },
  { label: "Evidence & Benchmarks", section: "Evidence", href: "/benchmarks" },
  { label: "Documentation", section: "Docs", href: "/docs" },
  { label: "IDE Guard Extension", section: "Integrations", href: "/extensions/ide" },
  { label: "n8n Community Node", section: "Integrations", href: "/integrations/n8n" },
  { label: "Pricing & Plans", section: "Pricing", href: "/pricing" },
  { label: "Security Architecture", section: "Security", href: "/security" },
  { label: "Book a Security Review", section: "Contact", href: "/contact-sales" },
];

export function CommandPalette({
  items = DEFAULT_COMMANDS,
  enableGlobalShortcut = true,
}: {
  items?: CommandItem[];
  enableGlobalShortcut?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) => item.label.toLowerCase().includes(q) || item.section.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (!enableGlobalShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setActiveIndex(0);
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableGlobalShortcut]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 0);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const selectItem = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setActiveIndex(0);
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
      >
        <Search size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>Search docs and pages...</span>
        <kbd className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
          Ctrl K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-20"
          role="presentation"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)] shadow-xl"
          >
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
              <Search size={16} strokeWidth={1.75} aria-hidden="true" className="text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
                  } else if (e.key === "Enter" && filtered[activeIndex]) {
                    e.preventDefault();
                    selectItem(filtered[activeIndex].href);
                  }
                }}
                placeholder="Jump to a page or doc..."
                aria-label="Filter pages and documentation"
                className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close command palette"
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
              >
                <X size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <ul role="listbox" className="max-h-72 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
                  No matching pages. Try "playground", "docs", or "benchmarks".
                </li>
              ) : (
                filtered.map((item, idx) => (
                  <li key={item.href} role="option" aria-selected={idx === activeIndex}>
                    <button
                      type="button"
                      onClick={() => selectItem(item.href)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex min-h-11 w-full items-center justify-between rounded-[8px] px-3 text-left text-sm transition-colors ${
                        idx === activeIndex
                          ? "bg-[var(--surface-2)] text-[var(--text)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      <span className="font-medium text-[var(--text)]">{item.label}</span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">{item.section}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
