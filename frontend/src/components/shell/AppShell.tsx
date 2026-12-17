'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ChefHat,
  FileText,
  Grid,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PlusCircle,
  Search,
  Settings,
  ShoppingBag,
  Sun,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useQuikBite } from '@/store/QuikBiteContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { BrewieCopilot } from './BrewieCopilot';
import { Modal } from '@/components/ui/Modal';
import { formatINR } from '@/utils/export';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/pos', label: 'Create Order', icon: PlusCircle },
  { to: '/dashboard/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/dashboard/bills', label: 'Bills', icon: FileText },
  { to: '/dashboard/kds', label: 'KDS', icon: ChefHat },
  { to: '/dashboard/inventory', label: 'Inventory', icon: Package },
];

const BOTTOM_NAV = [
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  { to: '/dashboard/more', label: 'More', icon: Grid },
];

export const AppShell: React.FC<{
  children: React.ReactNode;
  user: { name: string; email: string };
}> = ({ children, user }) => {
  const { state, toggleDarkMode, topUpWallet } = useQuikBite();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  async function signOut() {
    setSigningOut(true);
    setSignOutError('');
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!response.ok) throw new Error('Sign-out request failed');
      window.location.replace('/');
    } catch {
      setSignOutError('Could not sign out. Please try again.');
      setSigningOut(false);
    }
  }

  const isDashboardHome = pathname === '/dashboard';

  const openCmd = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('quikbite:open-cmd'));
    }
  };

  const renderNavLink = (item: { to: string; label: string; icon: React.ElementType; end?: boolean }) => {
    const Icon = item.icon;
    const isActive = item.end ? pathname === item.to : pathname.startsWith(item.to);
    return (
      <Link
        key={item.to}
        href={item.to}
        onClick={() => setMobileNavOpen(false)}
        className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
          isActive
            ? 'text-white'
            : 'text-stone-600 dark:text-stone-300 hover:bg-[#F7F4EF] dark:hover:bg-stone-800/70'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="sidebar-active-pill"
            transition={{ type: 'spring', stiffness: 450, damping: 34 }}
            className="absolute inset-0 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B]"
          />
        )}
        <Icon className="w-4 h-4 relative z-10 shrink-0" />
        <span className="relative z-10">{item.label}</span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <button onClick={() => router.push('/dashboard')} className="text-left focus:outline-none">
            <BrandLogo subtitle={state.settings.cafeName} />
          </button>
          <button
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-stone-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={openCmd}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs text-stone-500 hover:border-[#C86D3B]/60 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="w-3.5 h-3.5" /> Quick search...
          </span>
          <kbd className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-stone-800 border border-[#E7E2D8] dark:border-stone-700">
            ⌘K
          </kbd>
        </button>

        <nav className="space-y-1">{PRIMARY_NAV.map(renderNavLink)}</nav>
      </div>

      <div className="pt-4 border-t border-[#E7E2D8] dark:border-stone-800 space-y-1">
        {BOTTOM_NAV.map(renderNavLink)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F4EF] dark:bg-[#111315] text-[#1C1613] dark:text-[#F5F2EB] transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-[#191C1F] border-r border-[#E7E2D8] dark:border-stone-800 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <aside className="relative z-10 w-64 bg-white dark:bg-[#191C1F] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-[#191C1F]/85 backdrop-blur-md border-b border-[#E7E2D8] dark:border-stone-800 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E7E2D8] dark:border-stone-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={openCmd}
              className="hidden sm:inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs text-stone-500 hover:border-[#C86D3B]/50 transition-colors min-w-[240px] justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                Search orders, tables, menu...
              </span>
              <kbd className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-stone-800">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Wallet Balance Pill */}
            <button
              onClick={() => setWalletOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold tabular-nums hover:opacity-90 transition-opacity"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{formatINR(state.walletBalance)}</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              onClick={() => toggleDarkMode()}
              title="Toggle Light / Dark Mode"
              className="p-2 rounded-xl border border-[#E7E2D8] dark:border-stone-800 bg-[#F7F4EF] dark:bg-[#111315] hover:border-[#C86D3B]/50 transition-colors"
            >
              {state.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Owner Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-[#E7E2D8] dark:border-stone-800 hover:bg-[#F7F4EF] dark:hover:bg-stone-800 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-[#C86D3B] text-white flex items-center justify-center text-xs font-bold">
                  VJ
                </div>
                <span className="hidden md:inline text-xs font-semibold">Owner</span>
              </button>

              {profileOpen && (
                <>
                  <div onClick={() => setProfileOpen(false)} className="fixed inset-0 z-30" />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 shadow-xl p-2 z-40 text-xs">
                    <div className="px-3 py-2 border-b border-[#E7E2D8] dark:border-stone-800 mb-1">
                      <div className="font-bold">{user.name}</div>
                      <div className="text-stone-500 truncate">{user.email}</div>
                    </div>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        router.push('/dashboard/settings');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F7F4EF] dark:hover:bg-stone-800 text-left"
                    >
                      <User className="w-3.5 h-3.5" /> Business Profile
                    </button>
                    <button
                      onClick={() => void signOut()}
                      disabled={signingOut}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F7F4EF] dark:hover:bg-stone-800 text-left text-rose-600"
                    >
                      <LogOut className="w-3.5 h-3.5" /> {signingOut ? 'Signing out…' : 'Sign out'}
                    </button>
                    {signOutError && <p role="alert" className="px-3 py-2 text-xs text-rose-600">{signOutError}</p>}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating BREWIE on non-dashboard pages */}
      {!isDashboardHome && <BrewieCopilot variant="floating" />}

      {/* Quick Wallet Top-Up Modal */}
      <Modal
        open={walletOpen}
        onClose={() => setWalletOpen(false)}
        title="QuikBite Prepaid Wallet"
        subtitle="Used for WhatsApp order alerts & SMS notifications"
      >
        <div className="space-y-5">
          <div className="rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-stone-500">Available Balance</div>
              <div className="text-2xl font-extrabold tabular-nums text-[#166534] dark:text-emerald-400">
                {formatINR(state.walletBalance)}
              </div>
            </div>
            <div className="flex gap-2">
              {[250, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  onClick={() => topUpWallet(amt)}
                  className="px-3 py-2 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-bold hover:opacity-90 tabular-nums"
                >
                  +₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
              Recent Ledger
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {state.walletTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#F7F4EF]/60 dark:bg-stone-800/50"
                >
                  <span>{tx.description}</span>
                  <span
                    className={`font-bold tabular-nums ${
                      tx.type === 'credit' ? 'text-[#166534] dark:text-emerald-400' : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'credit' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
