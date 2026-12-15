import React from 'react';
import { OrderStatus } from '../../types/quikbite';

const STATUS_STYLES: Record<OrderStatus, { label: string; classes: string }> = {
  upi_queue: {
    label: 'UPI Queue',
    classes: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
  },
  pending: {
    label: 'Pending',
    classes: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300 border-orange-200 dark:border-orange-800/60',
  },
  in_kitchen: {
    label: 'In Kitchen',
    classes: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800/60',
  },
  ready: {
    label: 'Ready to Serve',
    classes: 'bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
  },
  completed: {
    label: 'Completed',
    classes: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border-stone-200 dark:border-stone-700',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800/60',
  },
};

export const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const cfg = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
};
