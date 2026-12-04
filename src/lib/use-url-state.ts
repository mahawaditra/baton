"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { pickOption, withParam } from "@/lib/url-params";

function useMirrorToUrl(key: string, values: string[]) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const encoded = new URLSearchParams(
    values.map((value) => [key, value]),
  ).toString();

  useEffect(() => {
    if (window.location.pathname !== pathname) return;
    const search = withParam(
      window.location.search,
      key,
      new URLSearchParams(encoded).getAll(key),
    );
    if (search === window.location.search) return;
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search}${window.location.hash}`,
    );
  }, [key, encoded, pathname, searchParams]);
}

export function useUrlText(key: string) {
  const searchParams = useSearchParams();
  const [value, setValue] = useState(() => searchParams.get(key) ?? "");
  useMirrorToUrl(key, value ? [value] : []);
  return [value, setValue] as const;
}

export function useUrlSet(key: string) {
  const searchParams = useSearchParams();
  const [value, setValue] = useState<Set<string>>(
    () => new Set(searchParams.getAll(key)),
  );
  useMirrorToUrl(key, [...value]);
  return [value, setValue] as const;
}

export function useUrlOption<T extends string>(
  key: string,
  options: readonly T[],
  fallback: T,
) {
  const searchParams = useSearchParams();
  const [value, setValue] = useState<T>(() =>
    pickOption(options, searchParams.get(key), fallback),
  );
  useMirrorToUrl(key, value === fallback ? [] : [value]);
  return [value, setValue] as const;
}
