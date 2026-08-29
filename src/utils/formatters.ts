/**
 * Formatting helpers for TelePlay Ethiopia
 */

export function formatCurrencyETB(amount: number): string {
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
    maximumFractionDigits: 0,
  }).format(amount).replace('ETB', '').trim() + ' ETB';
}

export function formatNumberWithCommas(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatEthiopianPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('251')) {
    const local = cleaned.slice(3);
    if (local.length === 9) {
      return `+251 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
    }
  } else if (cleaned.startsWith('09') || cleaned.startsWith('07')) {
    return `+251 ${cleaned.slice(1, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
}

export function maskPhoneNumber(phone: string): string {
  if (!phone) return '0911*****23';
  const cleaned = phone.replace(/[^0-9+]/g, '');
  
  if (cleaned.startsWith('+251')) {
    const digits = cleaned.slice(4);
    if (digits.length >= 7) {
      const prefix = '+251' + digits.slice(0, 2);
      const suffix = digits.slice(-2);
      return `${prefix}*****${suffix}`;
    }
  } else if (cleaned.startsWith('251')) {
    const digits = cleaned.slice(3);
    if (digits.length >= 7) {
      const prefix = '+251' + digits.slice(0, 2);
      const suffix = digits.slice(-2);
      return `${prefix}*****${suffix}`;
    }
  } else if (cleaned.startsWith('09') || cleaned.startsWith('07')) {
    if (cleaned.length >= 8) {
      const prefix = cleaned.slice(0, 4);
      const suffix = cleaned.slice(-2);
      return `${prefix}*****${suffix}`;
    }
  } else if (cleaned.startsWith('9') || cleaned.startsWith('7')) {
    const full = '0' + cleaned;
    const prefix = full.slice(0, 4);
    const suffix = full.slice(-2);
    return `${prefix}*****${suffix}`;
  }
  
  if (phone.length >= 7) {
    const pre = phone.slice(0, 4);
    const suf = phone.slice(-2);
    return `${pre}*****${suf}`;
  }
  return '0911*****23';
}

export function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return '00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function getRankBadgeColor(rank: number): { bg: string; text: string; border: string } {
  if (rank === 1) return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40' };
  if (rank === 2) return { bg: 'bg-slate-300/20', text: 'text-slate-200', border: 'border-slate-400/40' };
  if (rank === 3) return { bg: 'bg-amber-700/20', text: 'text-amber-500', border: 'border-amber-700/40' };
  return { bg: 'bg-slate-800/40', text: 'text-slate-400', border: 'border-slate-800' };
}
