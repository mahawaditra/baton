import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StatusPillTone = { bg: string; fg: string; dot: string };

export function StatusPill({
  tone,
  variant = "chip",
  children,
}: {
  tone: StatusPillTone;
  variant?: "chip" | "pill";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center whitespace-nowrap text-micro uppercase",
        variant === "pill"
          ? "pill pill-x-2 pill-y-[3px] pill-icon-1.5"
          : "gap-1.5 rounded-sm px-2",
        tone.bg,
        tone.fg,
      )}
    >
      <span
        data-pill-icon="start"
        className={cn("h-1.5 w-1.5 rounded-full", tone.dot)}
      />
      {children}
    </span>
  );
}
