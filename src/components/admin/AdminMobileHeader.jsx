import React, { useState } from 'react';
import {
  Menu,
  X,
  LogOut,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

/**
 * Android-app style top app bar for Admin Panel on mobile (< 768px via md:hidden)
 */
const AdminMobileHeader = ({
  activeTab,
  onOpenSidebar,
  onSignOut,
  userEmail = 'admin@macenza.com'
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="admin-mobile-header md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e6eae7] px-3.5 py-2.5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        {/* Left: Menu Hamburger + Branding */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#111815] hover:bg-[#f2f5f3] active:bg-[#eaf3ee] active:text-[#14452f] transition-colors cursor-pointer shrink-0"
            aria-label="Open navigation menu"
            title="Open all admin sections"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/logo.svg"
              alt="Macenza Logo"
              className="w-7 h-7 object-contain rounded-lg p-0.5 bg-[#f9faf9] border border-[#e6eae7] shrink-0"
            />
            <div className="min-w-0 flex flex-col">
              <span className="text-[10px] font-semibold tracking-wider text-[#64706a] uppercase leading-none">
                Admin Console
              </span>
              <h1 className="text-sm font-bold text-[#111815] tracking-tight truncate leading-tight mt-0.5">
                {activeTab}
              </h1>
            </div>
          </div>
        </div>

        {/* Right: Profile Avatar & Quick Actions Menu */}
        <div className="relative shrink-0 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsProfileOpen(prev => !prev)}
            className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-[#f6f7f6] hover:bg-[#eef2ef] border border-[#e2e7e4] transition-all cursor-pointer text-[#111815]"
            aria-label="Admin Profile Menu"
          >
            <div className="w-6 h-6 rounded-full bg-[#14452f] text-white flex items-center justify-center text-xs font-bold">
              {(userEmail || 'A').charAt(0).toUpperCase()}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64706a]" />
          </button>

          {/* Profile Dropdown / Mini Sheet */}
          {isProfileOpen && (
            <>
              <div
                className="fixed inset-0 z-40 bg-black/20"
                onClick={() => setIsProfileOpen(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-64 bg-white rounded-2xl shadow-xl border border-[#e6eae7] p-3 flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-2 py-1.5 border-b border-[#eef1ef]">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#14452f]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Administrator
                  </div>
                  <p className="text-xs font-semibold text-[#111815] truncate mt-0.5">
                    {userEmail}
                  </p>
                </div>

                <a
                  href="https://macenza.sanity.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#39453f] hover:bg-[#eaf3ee] hover:text-[#14452f] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>📝</span> Blog Studio
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8a9690]" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onSignOut();
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#c43b3b] hover:bg-[#feecec] transition-colors w-full text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-[#c43b3b]" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminMobileHeader;
