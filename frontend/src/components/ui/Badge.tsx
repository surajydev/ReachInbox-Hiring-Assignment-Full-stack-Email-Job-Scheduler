import React from 'react';

interface BadgeProps {
  status: 'SCHEDULED' | 'QUEUED' | 'SENDING' | 'SENT' | 'FAILED';
}

const statusConfig: Record<
  string,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  SCHEDULED: {
    label: 'Scheduled',
    bg: 'bg-[#ffb783]/10',
    text: 'text-[#ffb783]',
    border: 'border-[#ffb783]/30',
    dot: 'bg-[#ffb783]',
  },
  QUEUED: {
    label: 'Queued',
    bg: 'bg-[#4cd7f6]/10',
    text: 'text-[#4cd7f6]',
    border: 'border-[#4cd7f6]/30',
    dot: 'bg-[#4cd7f6]',
  },
  SENDING: {
    label: 'Sending',
    bg: 'bg-[#c0c1ff]/10',
    text: 'text-[#c0c1ff]',
    border: 'border-[#c0c1ff]/30',
    dot: 'bg-[#c0c1ff] animate-pulse',
  },
  SENT: {
    label: 'Sent',
    bg: 'bg-[#10b981]/10',
    text: 'text-[#10b981]',
    border: 'border-[#10b981]/30',
    dot: 'bg-[#10b981]',
  },
  FAILED: {
    label: 'Failed',
    bg: 'bg-[#ffb4ab]/10',
    text: 'text-[#ffb4ab]',
    border: 'border-[#ffb4ab]/30',
    dot: 'bg-[#ffb4ab]',
  },
};

const Badge: React.FC<BadgeProps> = ({ status }) => {
  const config = statusConfig[status] || statusConfig.SCHEDULED;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium border ${config.bg} ${config.text} ${config.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default Badge;
