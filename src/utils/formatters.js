/**
 * Format a numeric value as Indian Rupees (INR).
 */
export function formatINR(amount, options = {}) {
  if (amount === 0) return '₹0 (Scholarship / Free Tier)';
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    ...options,
  }).format(amount);
}

/**
 * Format IST schedule string consistently.
 */
export function formatISTSlot(start, end) {
  return `${start} – ${end} IST`;
}
