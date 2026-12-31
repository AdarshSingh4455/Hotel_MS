"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Search, UtensilsCrossed, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* 1. Tab Pill Glide                                                          */
/* -------------------------------------------------------------------------- */
export interface TabOption<T extends string> {
  id: T;
  label: string;
}

export function GlidingTabs<T extends string>({
  options,
  value,
  onChange,
  layoutGroupId,
  activeClassName = "bg-slate-900",
  className = "",
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (val: T) => void;
  layoutGroupId: string;
  activeClassName?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-slate-100 p-1 overflow-x-auto max-w-full",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "relative rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer",
              active ? "text-white" : "text-slate-600 hover:text-slate-900"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className={cn("absolute inset-0 rounded-full", activeClassName)}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Skeleton Handoff (Shimmer -> Smooth Content Fade)                       */
/* -------------------------------------------------------------------------- */
export function SkeletonImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center",
        className
      )}
    >
      {!loaded && !errored && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200" />
      )}
      {errored ? (
        <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
          <UtensilsCrossed className="h-6 w-6" />
        </div>
      ) : (
        <motion.img
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: loaded ? 1 : 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function MenuCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 flex gap-3 animate-pulse">
      <div className="h-24 w-24 rounded-xl bg-slate-200 shrink-0" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 w-2/3 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-1/2 rounded bg-slate-100" />
        <div className="flex justify-between pt-2">
          <div className="h-4 w-12 rounded bg-slate-200" />
          <div className="h-7 w-16 rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Button to Progress -> Checkmark                                         */
/* -------------------------------------------------------------------------- */
export function ProgressActionButton({
  onAction,
  idleLabel,
  doneLabel = "Done",
  errorLabel = "Failed, retry",
  className = "",
  style,
  icon,
}: {
  onAction: () => void | Promise<void>;
  idleLabel: string;
  doneLabel?: string;
  errorLabel?: string;
  className?: string;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
}) {
  const [phase, setPhase] = useState<"idle" | "progress" | "done" | "error">(
    "idle"
  );

  const handleClick = async () => {
    if (phase !== "idle") return;
    setPhase("progress");
    try {
      await new Promise((r) => setTimeout(r, 450));
      await onAction();
      setPhase("done");
      setTimeout(() => setPhase("idle"), 1300);
    } catch {
      setPhase("error");
      setTimeout(() => setPhase("idle"), 1600);
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      style={style}
      className={cn(
        "relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer",
        phase === "error" && "bg-red-600 text-white",
        className
      )}
    >
      {phase === "progress" && (
        <motion.span
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-y-0 left-0 bg-black/20"
        />
      )}
      <AnimatePresence mode="wait">
        {phase === "done" ? (
          <motion.span
            key="done"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 inline-flex items-center gap-1.5"
          >
            <Check className="h-4 w-4 stroke-[3]" /> {doneLabel}
          </motion.span>
        ) : phase === "error" ? (
          <motion.span
            key="error"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 inline-flex items-center gap-1.5"
          >
            <AlertCircle className="h-4 w-4" /> {errorLabel}
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 inline-flex items-center gap-1.5"
          >
            {icon}
            {phase === "progress" ? "Sending..." : idleLabel}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Search Expand                                                           */
/* -------------------------------------------------------------------------- */
export function ExpandableSearch({
  value,
  onChange,
  placeholder = "Search...",
  dark = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-end">
      <AnimatePresence initial={false} mode="wait">
        {open ? (
          <motion.div
            key="input"
            initial={{ width: 38, opacity: 0.5 }}
            animate={{ width: 195, opacity: 1 }}
            exit={{ width: 38, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 h-8 border",
              dark
                ? "bg-white/15 border-white/25 text-white"
                : "bg-white border-slate-200 text-slate-900 shadow-sm"
            )}
          >
            <Search className="h-3.5 w-3.5 shrink-0 opacity-70" />
            <input
              autoFocus
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className={cn(
                "w-full bg-transparent text-xs focus:outline-none",
                dark ? "placeholder:text-white/60" : "placeholder:text-slate-400"
              )}
            />
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="icon"
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen(true)}
            aria-label="Open search"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer",
              dark
                ? "bg-white/15 border-white/25 text-white hover:bg-white/25"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
            )}
          >
            <Search className="h-3.5 w-3.5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Toggle Squash (Veg-only & Stock ON/OFF)                                 */
/* -------------------------------------------------------------------------- */
export function SquashToggle({
  checked,
  onChange,
  label,
  activeColor = "bg-emerald-600",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  activeColor?: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scaleX: 1.09, scaleY: 0.91 }}
      transition={{ type: "spring", stiffness: 500, damping: 24 }}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 cursor-pointer select-none"
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
          checked ? activeColor : "bg-slate-300"
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 550, damping: 28 }}
          className={cn(
            "h-5 w-5 rounded-full bg-white shadow-sm",
            checked ? "ml-auto" : "ml-0"
          )}
        />
      </span>
      <span className="text-xs font-semibold text-slate-700">{label}</span>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Hold to Confirm (1.5s press-and-hold for Checkout Room / Cancel Order)  */
/* -------------------------------------------------------------------------- */
export function HoldToConfirmButton({
  onConfirm,
  label,
  holdingLabel = "Hold 1.5s...",
  durationMs = 1500,
  className = "",
}: {
  onConfirm: () => void;
  label: string;
  holdingLabel?: string;
  durationMs?: number;
  className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const cancelHold = () => {
    setHolding(false);
    setProgress(0);
    if (timerRef.current) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
  };

  const startHold = () => {
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);
      if (pct >= 100) {
        cancelHold();
        onConfirm();
        return;
      }
      timerRef.current = requestAnimationFrame(tick);
    };
    timerRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => cancelHold, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onContextMenu={(e) => e.preventDefault()}
      style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
      className={cn(
        "relative overflow-hidden select-none touch-none inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer",
        className
      )}
    >
      <span
        className="absolute inset-y-0 left-0 bg-red-600/25 transition-none"
        style={{ width: `${progress}%` }}
      />
      <span className="relative z-10">
        {holding ? holdingLabel : label}
      </span>
    </button>
  );
}
