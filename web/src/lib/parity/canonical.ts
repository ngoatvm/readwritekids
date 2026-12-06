/** JSON with object keys sorted at every level, so the snapshot does not depend on key order. */
export function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, canonical((value as Record<string, unknown>)[k])]),
    );
  }
  return value;
}

export const canonicalJson = (value: unknown) => `${JSON.stringify(canonical(value), null, 1)}\n`;
