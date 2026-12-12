"use client";

import { useEffect, useState, useRef } from "react";
import { useTour } from "./DashboardTourProvider";
import { X, ChevronLeft, ChevronRight, Check, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function TourOverlay() {
  const {
    active,
    step,
    currentStep,
    totalSteps,
    nextStep,
    prevStep,
    goToStep,
    endTour,
  } = useTour();

  const tooltipRef = useRef<HTMLDivElement>(null);
  const [windowWidth, setWindowWidth] = useState(0);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);
  const [tooltipSide, setTooltipSide] = useState<"right" | "left" | "center">("center");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const w = window.innerWidth;
      const timer = setTimeout(() => setWindowWidth(w), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!active || !tooltipRef.current) return;
    const tooltip = tooltipRef.current;
    tooltip.focus();

    const handleTabTrap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const focusable = tooltip.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleTabTrap);
    return () => document.removeEventListener("keydown", handleTabTrap);
  }, [active, currentStep]);

  useEffect(() => {
    if (!active || !step?.selector) {
      if (highlightRect) {
        requestAnimationFrame(() => {
          setHighlightRect(null);
          setTooltipSide("center");
        });
      }
      return;
    }

    const nav = document.querySelector("nav");
    const root = nav ?? document;
    const el = root.querySelector(step.selector);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const rect = el.getBoundingClientRect();
      requestAnimationFrame(() => {
        setHighlightRect(rect);
        setTooltipSide(windowWidth > 0 && rect.left > windowWidth / 2 ? "left" : "right");
      });
    } else {
      requestAnimationFrame(() => {
        setHighlightRect(null);
        setTooltipSide("center");
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step?.id, step?.selector, windowWidth]);

  useEffect(() => {
    if (!active) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") endTour();
      if (e.key === "ArrowRight" || e.key === "Enter") nextStep();
      if (e.key === "ArrowLeft") prevStep();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [active, endTour, nextStep, prevStep]);

  if (!active || !step) return null;

  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  const tooltipStyle: React.CSSProperties =
    highlightRect && tooltipSide !== "center" && windowWidth >= 768
      ? {
          position: "fixed",
          top: Math.max(24, Math.min(highlightRect.top - 16, window.innerHeight - 340)),
          left:
            tooltipSide === "right"
              ? Math.min(highlightRect.right + 20, windowWidth - 460)
              : Math.max(20, highlightRect.left - 456),
          width: 440,
          maxWidth: "calc(100vw - 32px)",
        }
      : {
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 480,
          maxWidth: "calc(100vw - 32px)",
        };

  return (
    <div
      className="fixed inset-0 z-[9999]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="soterai-tour-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0"
        style={{ background: "rgba(17, 17, 19, 0.58)", backdropFilter: "blur(3px)" }}
        onClick={endTour}
      />

      {/* Highlight ring around target nav item */}
      {highlightRect && (
        <div
          className="pointer-events-none fixed rounded-lg transition-all duration-200"
          style={{
            top: highlightRect.top - 4,
            left: highlightRect.left - 4,
            width: highlightRect.width + 8,
            height: highlightRect.height + 8,
            border: "2px solid #B23B0B",
            boxShadow: "0 0 0 4px rgba(178, 59, 11, 0.22)",
          }}
        />
      )}

      {/* Enterprise Tour Card */}
      <div
        ref={tooltipRef}
        tabIndex={-1}
        style={{
          ...tooltipStyle,
          background: "var(--surface, #FFFFFF)",
          color: "var(--text, #14110F)",
          border: "1px solid var(--border, #E3DED3)",
          borderRadius: 14,
          boxShadow: "0 20px 50px rgba(17, 17, 19, 0.24), 0 2px 8px rgba(17, 17, 19, 0.08)",
          outline: "none",
          overflow: "hidden",
        }}
      >
        {/* Top bar: step badge + close button (never overlapping) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "14px 18px",
            borderBottom: "1px solid var(--border, #E3DED3)",
            background: "var(--bg-subtle, #F4F1EA)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontFamily: "var(--font-sa-mono), ui-monospace, monospace",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "3px 8px",
                borderRadius: 4,
                background: "rgba(178, 59, 11, 0.12)",
                color: "#B23B0B",
              }}
            >
              {step.group}
            </span>
            <span
              style={{
                fontFamily: "var(--font-sa-mono), ui-monospace, monospace",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--text-muted, #5B5750)",
              }}
            >
              Step {currentStep + 1} of {totalSteps}
            </span>
          </div>

          <button
            type="button"
            onClick={endTour}
            aria-label="Close product tour"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 30,
              height: 30,
              borderRadius: 6,
              border: "1px solid var(--border, #E3DED3)",
              background: "var(--surface, #FFFFFF)",
              color: "var(--text, #14110F)",
              cursor: "pointer",
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "20px 22px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span
              style={{
                fontFamily: "var(--font-sa-mono), ui-monospace, monospace",
                fontSize: 12,
                fontWeight: 700,
                width: 28,
                height: 28,
                borderRadius: 6,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#14110F",
                color: "#FFFFFF",
                flexShrink: 0,
              }}
            >
              {step.icon}
            </span>
            <h2
              id="soterai-tour-title"
              style={{
                margin: 0,
                fontSize: 19,
                fontWeight: 700,
                lineHeight: 1.3,
                color: "var(--text, #14110F)",
              }}
            >
              {step.title}
            </h2>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: 1.65,
              color: "var(--text-muted, #4A4640)",
            }}
          >
            {step.description}
          </p>

          {step.href && (
            <div style={{ marginTop: 12 }}>
              <Link
                href={step.href}
                onClick={endTour}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#B23B0B",
                  textDecoration: "none",
                }}
              >
                Open this view <ArrowUpRight size={14} />
              </Link>
            </div>
          )}

          {/* Segmented progress bar */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))`,
              gap: 6,
              marginTop: 18,
            }}
            aria-label="Tour progress"
          >
            {Array.from({ length: totalSteps }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goToStep(i)}
                aria-label={`Go to step ${i + 1}`}
                style={{
                  height: 4,
                  borderRadius: 999,
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  background: i <= currentStep ? "#B23B0B" : "var(--border, #E3DED3)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "12px 18px",
            borderTop: "1px solid var(--border, #E3DED3)",
            background: "var(--bg-subtle, #FAF9F5)",
          }}
        >
          <button
            type="button"
            onClick={endTour}
            style={{
              background: "transparent",
              border: "none",
              padding: "6px 8px",
              fontSize: 13,
              fontWeight: 600,
              color: "var(--text-muted, #5B5750)",
              cursor: "pointer",
            }}
          >
            Skip tour
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {!isFirst && (
              <button
                type="button"
                onClick={prevStep}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "7px 12px",
                  borderRadius: 8,
                  border: "1px solid var(--border, #D6D0C4)",
                  background: "var(--surface, #FFFFFF)",
                  color: "var(--text, #14110F)",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <ChevronLeft size={14} /> Back
              </button>
            )}
            <button
              type="button"
              onClick={isLast ? endTour : nextStep}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                background: "#B23B0B",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {isLast ? (
                <>
                  <Check size={14} /> Finish
                </>
              ) : (
                <>
                  Next <ChevronRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
