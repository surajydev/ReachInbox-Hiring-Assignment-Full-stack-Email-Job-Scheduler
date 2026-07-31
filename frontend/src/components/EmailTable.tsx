import React from 'react';
import type { EmailJob } from '../types';
import Badge from './ui/Badge';
import Skeleton from './ui/Skeleton';
import EmptyState from './ui/EmptyState';
import { Clock, Send, ExternalLink } from 'lucide-react';

interface EmailTableProps {
  emails: EmailJob[];
  isLoading: boolean;
  type: 'scheduled' | 'sent';
}

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const EmailTable: React.FC<EmailTableProps> = ({ emails, isLoading, type }) => {
  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton rows={6} />
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <EmptyState
        title={type === 'scheduled' ? 'No scheduled emails' : 'No sent emails'}
        description={
          type === 'scheduled'
            ? 'Schedule your first email campaign to get started.'
            : 'Emails will appear here once they have been sent.'
        }
        icon={
          type === 'scheduled' ? (
            <Clock size={28} className="text-[#c0c1ff]" />
          ) : (
            <Send size={28} className="text-[#4cd7f6]" />
          )
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#1f1f27]/80 backdrop-blur-md text-[#908fa0] text-xs font-semibold uppercase tracking-wider border-b border-white/10">
            <th className="px-6 py-4 font-medium">Recipient</th>
            <th className="px-6 py-4 font-medium">Subject</th>
            <th className="px-6 py-4 font-medium">
              {type === 'scheduled' ? 'Scheduled Time' : 'Sent Time'}
            </th>
            <th className="px-6 py-4 font-medium">Status</th>
            {type === 'sent' && <th className="px-6 py-4 font-medium">Ethereal Preview</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 font-sans">
          {emails.map((email) => {
            const previewUrl = email.errorMessage?.startsWith('Preview: ')
              ? email.errorMessage.replace('Preview: ', '')
              : null;

            return (
              <tr key={email.id} className="magnetic-row">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#8083ff]/10 border border-[#8083ff]/20 flex items-center justify-center text-[#c0c1ff]">
                      <span className="material-symbols-outlined text-base">mail</span>
                    </div>
                    <span className="text-sm font-medium text-white">{email.recipientEmail}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-[#e4e1ed] line-clamp-1">{email.subject}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs text-[#908fa0]">
                    {formatDate(
                      type === 'scheduled' ? email.scheduledAt : email.sentAt || email.scheduledAt
                    )}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <Badge status={email.status} />
                </td>
                {type === 'sent' && (
                  <td className="px-6 py-4">
                    {previewUrl ? (
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#4cd7f6]/10 text-[#4cd7f6] hover:bg-[#4cd7f6]/20 border border-[#4cd7f6]/30 transition-all shadow-[0_0_10px_rgba(76,215,246,0.15)]"
                      >
                        <span>View Preview</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="text-xs text-[#908fa0]">N/A</span>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default EmailTable;
