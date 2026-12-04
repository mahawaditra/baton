export function withParam(search: string, key: string, values: string[]) {
  const params = new URLSearchParams(search);
  const current = params.getAll(key);
  if (
    current.length === values.length &&
    current.every((value, index) => value === values[index])
  ) {
    return search;
  }
  params.delete(key);
  for (const value of values) params.append(key, value);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function pickOption<T extends string>(
  options: readonly T[],
  raw: string | null,
  fallback: T,
): T {
  return options.find((option) => option === raw) ?? fallback;
}
