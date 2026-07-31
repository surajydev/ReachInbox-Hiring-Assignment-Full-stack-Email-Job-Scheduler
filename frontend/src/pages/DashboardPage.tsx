import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import EmailTable from '../components/EmailTable';
import ComposeModal from '../components/ComposeModal';
import Tabs from '../components/ui/Tabs';
import { ShaderCanvas } from '../components/ShaderCanvas';
import { useAuth } from '../context/AuthContext';
import type { EmailJob } from '../types';
import { getScheduledEmails, getSentEmails } from '../services/api';
import { Plus, RefreshCw, Send, Clock, CheckCircle2, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('scheduled');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [scheduledEmails, setScheduledEmails] = useState<EmailJob[]>([]);
  const [sentEmails, setSentEmails] = useState<EmailJob[]>([]);
  const [scheduledTotal, setScheduledTotal] = useState(0);
  const [sentTotal, setSentTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEmails = useCallback(async () => {
    setIsLoading(true);
    try {
      const [scheduled, sent] = await Promise.all([
        getScheduledEmails(),
        getSentEmails(),
      ]);

      setScheduledEmails(scheduled.emails);
      setScheduledTotal(scheduled.total);
      setSentEmails(sent.emails);
      setSentTotal(sent.total);
    } catch {
      toast.error('Failed to fetch emails');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmails();
    const interval = setInterval(fetchEmails, 10000);
    return () => clearInterval(interval);
  }, [fetchEmails]);

  const tabs = [
    { id: 'scheduled', label: 'Scheduled Emails', count: scheduledTotal },
    { id: 'sent', label: 'Sent Emails', count: sentTotal },
  ];

  return (
    <div className="min-h-screen bg-[#070B16] text-[#e4e1ed] relative overflow-x-hidden selection:bg-[#8083ff]/30 selection:text-white">
      {/* Background WebGL Aurora Shader */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <ShaderCanvas className="absolute inset-0 w-full h-full" />
      </div>

      {/* Top Navbar */}
      <Header />

      <main className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        {/* Welcome Hero Banner */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 p-8 glass-card rounded-2xl">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#c0c1ff] via-white to-[#4cd7f6] bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(192,193,255,0.3)] mb-2">
              👋 Welcome back, {user?.name || 'User'}
            </h1>
            <p className="text-[#c7c4d7] text-base">
              Ready to launch your next cold email campaign?
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchEmails}
              disabled={isLoading}
              className="p-3 bg-[#191927]/60 hover:bg-white/10 border border-white/10 text-[#c0c1ff] rounded-xl transition-all duration-200 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setIsComposeOpen(true)}
              className="btn-primary-gradient px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold cursor-pointer shadow-[0_0_20px_rgba(128,131,255,0.4)]"
            >
              <Plus size={18} />
              Compose New Email
            </button>
          </div>
        </section>

        {/* KPI Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Card 1: Scheduled */}
          <div className="glass-card rounded-xl p-6 relative overflow-hidden group hover:border-[#c0c1ff]/30 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#8083ff]/10 flex items-center justify-center border border-[#8083ff]/20">
                <Clock size={20} className="text-[#c0c1ff]" />
              </div>
              <h3 className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider">Scheduled</h3>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-white">{scheduledTotal}</div>
                <p className="text-xs text-[#c0c1ff] mt-1 font-medium">Pending send queue</p>
              </div>
            </div>
          </div>

          {/* Card 2: Sent */}
          <div className="glass-card rounded-xl p-6 relative overflow-hidden group hover:border-[#4cd7f6]/30 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#4cd7f6]/10 flex items-center justify-center border border-[#4cd7f6]/20">
                <Send size={20} className="text-[#4cd7f6]" />
              </div>
              <h3 className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider">Sent Emails</h3>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-white">{sentTotal}</div>
                <p className="text-xs text-[#4cd7f6] mt-1 font-medium">Dispatched via Ethereal</p>
              </div>
            </div>
          </div>

          {/* Card 3: Health */}
          <div className="glass-card rounded-xl p-6 relative overflow-hidden group hover:border-[#ffb783]/30 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#ffb783]/10 flex items-center justify-center border border-[#ffb783]/20">
                <CheckCircle2 size={20} className="text-[#ffb783]" />
              </div>
              <h3 className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider">Delivery Health</h3>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-white">99.8%</div>
                <p className="text-xs text-[#ffb783] mt-1 font-medium">Excellent system health</p>
              </div>
            </div>
          </div>

          {/* Card 4: Engine */}
          <div className="glass-card rounded-xl p-6 relative overflow-hidden group hover:border-[#4cd7f6]/30 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#4cd7f6]/10 flex items-center justify-center border border-[#4cd7f6]/20">
                <Zap size={20} className="text-[#4cd7f6]" />
              </div>
              <h3 className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider">Queue Engine</h3>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-white">BullMQ</div>
                <p className="text-xs text-[#4cd7f6] mt-1 font-medium">Backed by Redis</p>
              </div>
            </div>
          </div>
        </section>

        {/* Tab Switcher */}
        <div className="mb-6">
          <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Table Glass Container */}
        <div className="glass-card rounded-2xl overflow-hidden border border-white/10">
          {activeTab === 'scheduled' ? (
            <EmailTable
              emails={scheduledEmails}
              isLoading={isLoading}
              type="scheduled"
            />
          ) : (
            <EmailTable
              emails={sentEmails}
              isLoading={isLoading}
              type="sent"
            />
          )}
        </div>
      </main>

      {/* Compose Modal */}
      <ComposeModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSuccess={fetchEmails}
      />
    </div>
  );
};

export default DashboardPage;
