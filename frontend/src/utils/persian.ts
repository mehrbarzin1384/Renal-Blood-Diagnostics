/**
 * Clinical Formatting & Badge Utilities
 * Student: Mehrbarzin Rostami | ID: 402405013
 */

export const toPersianDigits = (n: number | string | null | undefined): string => {
  if (n === null || n === undefined) return '';
  return n.toString();
};

export const formatVolume = (ml: number | string): string => {
  return `${ml} mL`;
};

export const formatDaysRemaining = (days: number): string => {
  if (days < 0) return 'Expired';
  if (days === 0) return 'Expires Today';
  return `${days}d remaining`;
};

export const getBloodTypeBadge = (bloodType: string) => {
  switch (bloodType) {
    case 'O+':
    case 'O-':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 font-bold';
    case 'A+':
    case 'A-':
      return 'bg-rose-50 text-rose-700 border-rose-200/80 font-bold';
    case 'B+':
    case 'B-':
      return 'bg-blue-50 text-blue-700 border-blue-200/80 font-bold';
    case 'AB+':
    case 'AB-':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200/80 font-bold';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200/80 font-bold';
  }
};

export const getUrgencyBadge = (level: number) => {
  switch (level) {
    case 3:
      return {
        label: 'Critical (L3)',
        className: 'bg-rose-50 text-rose-700 border-rose-200 font-bold',
        indicator: 'bg-rose-500'
      };
    case 2:
      return {
        label: 'Urgent (L2)',
        className: 'bg-amber-50 text-amber-700 border-amber-200 font-bold',
        indicator: 'bg-amber-500'
      };
    case 1:
    default:
      return {
        label: 'Standard (L1)',
        className: 'bg-blue-50 text-blue-700 border-blue-200 font-bold',
        indicator: 'bg-blue-500'
      };
  }
};
