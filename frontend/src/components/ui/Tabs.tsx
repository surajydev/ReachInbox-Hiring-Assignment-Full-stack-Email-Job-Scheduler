import React from 'react';

interface TabsProps {
  tabs: { id: string; label: string; count?: number }[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="flex gap-1.5 p-1.5 bg-[#13131b]/60 backdrop-blur-2xl rounded-xl border border-white/10 w-fit">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer ${
            activeTab === tab.id
              ? 'bg-gradient-to-r from-[#8083ff]/30 to-[#03b5d3]/30 text-white border border-[#c0c1ff]/40 shadow-[0_0_15px_rgba(192,193,255,0.2)]'
              : 'text-[#908fa0] hover:text-white hover:bg-white/5'
          }`}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === tab.id
                  ? 'bg-[#c0c1ff]/20 text-[#c0c1ff]'
                  : 'bg-white/5 text-[#908fa0]'
              }`}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
