import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Search, Bell } from 'lucide-react';

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="sticky top-4 z-50 max-w-[1440px] mx-auto px-4 sm:px-6">
      <div className="flex items-center justify-between px-6 py-3 bg-[#13131b]/60 backdrop-blur-3xl rounded-xl border border-white/10 border-t border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]">
        {/* Left: Brand & Search */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8083ff] to-[#03b5d3] flex items-center justify-center shadow-[0_0_15px_rgba(192,193,255,0.3)]">
              <span className="material-symbols-outlined text-white text-lg">mail</span>
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-[#c0c1ff] to-[#4cd7f6] bg-clip-text text-transparent">
              ReachInbox
            </span>
          </div>

          <div className="hidden md:flex items-center relative">
            <Search size={16} className="absolute left-3 text-[#908fa0] pointer-events-none" />
            <input
              type="text"
              placeholder="Search campaigns, sequences..."
              className="bg-[#292932]/50 border border-white/10 text-sm text-[#e4e1ed] placeholder-[#908fa0] rounded-lg pl-9 pr-4 py-1.5 w-64 focus:outline-none focus:border-[#8083ff] focus:ring-1 focus:ring-[#8083ff] transition-all"
            />
          </div>
        </div>

        {/* Right: Notifications, User profile & Logout */}
        <div className="flex items-center gap-3">
          <button className="p-2 text-[#c7c4d7] hover:text-white hover:bg-white/5 rounded-full relative transition-colors cursor-pointer">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#ffb4ab] rounded-full"></span>
          </button>

          <div className="h-6 w-px bg-white/10 mx-1"></div>

          <div className="flex items-center gap-3">
            <img
              src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=8083ff&color=fff`}
              alt={user.name}
              className="w-8 h-8 rounded-full border border-[#c0c1ff]/50 object-cover ring-2 ring-[#8083ff]/20"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[#e4e1ed]">{user.name}</p>
              <p className="text-[10px] text-[#908fa0]">{user.email}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="p-2 text-[#908fa0] hover:text-[#ffb4ab] hover:bg-[#ffb4ab]/10 rounded-lg transition-colors cursor-pointer ml-1"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
