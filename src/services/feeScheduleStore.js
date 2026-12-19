import { useEffect, useState } from 'react';
import { FEE_SCHEDULE_INR } from '@/mockData/admissions';
import { formatINR } from '@/utils/formatters';

const FEE_STORAGE_KEY = 'kalvinet_live_fee_schedule_v1';
const ADMIN_DOCS_STORAGE_KEY = 'kalvinet_live_admin_rag_docs_v1';
const FEES_EVENT = 'kalvinet:fees-updated';
const DOCS_EVENT = 'kalvinet:rag-docs-updated';

export function getLiveFeeSchedule() {
  try {
    const raw = localStorage.getItem(FEE_STORAGE_KEY);
    if (!raw) {
      return {
        fees: FEE_SCHEDULE_INR.map((row) => ({ ...row })),
        updatedAt: null,
        updatedBy: 'default',
      };
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.fees) && parsed.fees.length === FEE_SCHEDULE_INR.length) {
      return parsed;
    }
  } catch {
    // Fall back to canonical config
  }
  return {
    fees: FEE_SCHEDULE_INR.map((row) => ({ ...row })),
    updatedAt: null,
    updatedBy: 'default',
  };
}

export function saveLiveFeeSchedule(nextFees, updatedBy = 'admin') {
  const payload = {
    fees: nextFees.map((row) => ({
      bandId: row.bandId,
      label: row.label,
      annualFee: Math.max(0, Number(row.annualFee) || 0),
      termFee: Math.max(0, Number(row.termFee) || 0),
      kitFee: Math.max(0, Number(row.kitFee) || 0),
    })),
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
  try {
    localStorage.setItem(FEE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(FEES_EVENT, { detail: payload }));
  return payload;
}

export function resetLiveFeeSchedule() {
  try {
    localStorage.removeItem(FEE_STORAGE_KEY);
  } catch {
    // ignore
  }
  const reset = {
    fees: FEE_SCHEDULE_INR.map((row) => ({ ...row })),
    updatedAt: new Date().toISOString(),
    updatedBy: 'default-reset',
  };
  window.dispatchEvent(new CustomEvent(FEES_EVENT, { detail: reset }));
  return reset;
}

export function formatFeeSummaryMarkdown(fees = getLiveFeeSchedule().fees, updatedAt = null) {
  const lines = fees.map(
    (f) =>
      `- **${f.label}:** ${formatINR(f.annualFee)} / year *(Term: ${formatINR(f.termFee)}, Kit: ${formatINR(f.kitFee)})*`
  );
  const stamp = updatedAt
    ? `\n\n*Last updated by Admin: ${updatedAt.slice(0, 19).replace('T', ' ')} UTC*`
    : '';
  return `Here is the **current live KalviNet Academy annual fee structure (INR)**:\n\n${lines.join('\n')}\n\nTerm-wise (3 installments) and zero-cost monthly UPI/EMI plans are available.${stamp}`;
}

export function getPublishedAdminRagDocs() {
  try {
    const raw = localStorage.getItem(ADMIN_DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((d) => d.status === 'published') : [];
  } catch {
    return [];
  }
}

export function syncPublishedAdminRagDocs(managedDocs) {
  const published = (managedDocs || []).filter((d) => d.status === 'published');
  try {
    localStorage.setItem(ADMIN_DOCS_STORAGE_KEY, JSON.stringify(published));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(DOCS_EVENT, { detail: published }));
  return published;
}

export function useLiveFeeSchedule() {
  const [state, setState] = useState(getLiveFeeSchedule);

  useEffect(() => {
    const sync = () => setState(getLiveFeeSchedule());
    window.addEventListener(FEES_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(FEES_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return state;
}
