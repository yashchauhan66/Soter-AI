"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CornerDownLeft, Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { heroProducts, navGroups } from "./DashboardSidebar";
import { FEATURES, matchScore, type FeatureItem } from "./FeatureSearchBar";

interface PaletteItem {
  label: string;
  href: string;
  group: string;
  keywords: string[];
}

const featureByHref = new Map<string, FeatureItem>(FEATURES.map((f) => [f.href, f]));

function buildCatalog(): PaletteItem[] {
  const byHref = new Map<string, PaletteItem>();

  const add = (label: string, href: string, group: string) => {
    const existing = byHref.get(href);
    const feature = featureByHref.get(href);
    const keywords = feature ? feature.keywords : [];
    if (existing) {
      existing.keywords = Array.from(new Set([...existing.keywords, ...keywords]));
      return;
    }
    byHref.set(href, { label, href, group, keywords });
  };

  for (const product of heroProducts) {
    add(product.label, product.href, product.label);
    for (const item of product.items) {
      add(item.label, item.href, product.label);
    }
  }

  for (const grp of navGroups) {
    for (const item of grp.items) {
      add(item.label, item.href, grp.label);
    }
  }

  return Array.from(byHref.values());
}

const CATALOG: PaletteItem[] = buildCatalog();

export function CommandPalette({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
} = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  const open = controlledOpen ?? internalOpen;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return CATALOG;
    return CATALOG.map((item) => ({ item, score: matchScore(q, item) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((s) => s.item);
  }, [query]);

  const onOpenChange = useCallback(
    (next: boolean) => {
      if (controlledOnOpenChange) {
        controlledOnOpenChange(next);
      } else {
        setInternalOpen(next);
      }
      if (!next) {
        setQuery("");
        setSelectedIndex(0);
      }
    },
    [controlledOnOpenChange],
  );

  const navigate = useCallback(
    (href: string) => {
      onOpenChange(false);
      router.push(href);
    },
    [onOpenChange, router],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    const onOpenEvent = () => onOpenChange(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onOpenEvent);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.children[selectedIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex, open, results.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = results[selectedIndex];
      if (item) navigate(item.href);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Command palette — jump to a security control"
        titleVisuallyHidden
        hideClose
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
        className="top-[12vh] max-w-xl translate-y-0 overflow-hidden p-0"
      >
        <div className="relative border-b border-[var(--border)] bg-[var(--surface)]">
          <Search
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search 40+ controls, logs, API keys, policies..."
            className="h-14 w-full bg-transparent pl-11 pr-4 text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
            maxLength={200}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="command-palette-list"
            aria-activedescendant={results[selectedIndex] ? `cmd-${results[selectedIndex].href}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {results.length > 0 ? (
          <ul
            ref={listRef}
            id="command-palette-list"
            role="listbox"
            aria-label="Security controls"
            className="max-h-[52vh] overflow-y-auto p-2"
          >
            {results.map((item, index) => {
              const selected = index === selectedIndex;
              return (
                <li key={item.href} id={`cmd-${item.href}`} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      selected
                        ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                        : "text-[var(--text)] hover:bg-[var(--surface-2)]"
                    }`}
                    tabIndex={-1}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      <span className="font-medium">{item.label}</span>
                      <span className="ml-2 text-xs text-[var(--text-muted)]">{item.group}</span>
                    </span>
                    {selected ? (
                      <CornerDownLeft size={14} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <ArrowRight size={14} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-4 py-10 text-center text-sm text-[var(--text-muted)]">
            No controls match &ldquo;{query}&rdquo;
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-[11px] text-[var(--text-muted)]">
          <span className="flex items-center gap-3">
            <span>
              <Kbd>↑</Kbd> <Kbd>↓</Kbd> navigate
            </span>
            <span>
              <Kbd>↵</Kbd> open
            </span>
          </span>
          <span>
            <Kbd>Esc</Kbd> close
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[var(--text)]">
      {children}
    </kbd>
  );
}
