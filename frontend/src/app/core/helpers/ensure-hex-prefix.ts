export function ensureHexPrefix(value: string | null | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
}
