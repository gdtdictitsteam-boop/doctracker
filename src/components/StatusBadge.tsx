import React from 'react';
import clsx from 'clsx';
import { DocStatus } from '../types';

interface StatusBadgeProps {
  status: DocStatus;
  className?: string;
}

const statusMap: Record<DocStatus, { label: string; colorClass: string }> = {
  pending: {
    label: 'កំពុងរង់ចាំ',
    colorClass: 'bg-amber-100 text-amber-700',
  },
  processing: {
    label: 'កំពុងពិនិត្យ',
    colorClass: 'bg-blue-100 text-blue-700',
  },
  completed: {
    label: 'រួចរាល់',
    colorClass: 'bg-emerald-100 text-emerald-700',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const config = statusMap[status] || statusMap.pending;
  
  return (
    <span
      className={clsx(
        'px-2 py-1 text-[10px] font-bold rounded-full uppercase inline-block',
        config.colorClass,
        className
      )}
    >
      {config.label}
    </span>
  );
};
