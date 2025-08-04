import React from 'react';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const StatusBadge = ({ status, size = 'normal' }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'In Stock':
        return {
          style: 'bg-green-500/20 text-green-300 border-green-500/30',
          Icon: CheckCircle
        };
      case 'Low Stock':
        return {
          style: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
          Icon: AlertTriangle
        };
      case 'Out of Stock':
        return {
          style: 'bg-red-500/20 text-red-300 border-red-500/30',
          Icon: XCircle
        };
      default:
        return {
          style: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
          Icon: CheckCircle
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.Icon;

  const sizeClasses = size === 'sm' 
    ? 'px-2 py-1 text-xs gap-1' 
    : 'px-3 py-1.5 text-xs gap-1.5';

  const iconSize = size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3';

  return (
    <span className={`inline-flex items-center rounded-full font-semibold border backdrop-blur-sm transition-all duration-200 ${config.style} ${sizeClasses}`}>
      <Icon className={iconSize} />
      {size === 'sm' ? status.split(' ')[0] : status}
    </span>
  );
};

export default StatusBadge;