export function formatVnd(value: unknown): string {
  const n =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(value)
        : value == null
          ? 0
          : Number(value);

  if (!Number.isFinite(n)) return '0đ';

  // VND is typically displayed as integer; backend may return "50000.00" strings.
  const rounded = Math.round(n);
  return `${rounded.toLocaleString('vi-VN')}đ`;
}

