"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { THEME_COLORS } from "@/lib/theme-colors";

export function ThemeColorSync() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return;
    const metas = document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"][media]',
    );
    for (const meta of metas) meta.content = THEME_COLORS[resolvedTheme];
  }, [resolvedTheme, pathname]);

  return null;
}
