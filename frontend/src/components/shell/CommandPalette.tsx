'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChefHat,
  Coffee,
  FileText,
  LayoutDashboard,
  Package,
  PlusCircle,
  Search,
  Settings,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { formatINR } from '../../utils/export';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const NAV_COMMANDS = [
  { label: 'Dashboard Overview', path: '/dashboard', icon: LayoutDashboard, group: 'Navigation' },
  { label: 'Create Order (POS)', path: '/dashboard/pos', icon: PlusCircle, group: 'Navigation' },
  { label: 'Orders & UPI Queue', path: '/dashboard/orders', icon: ShoppingBag, group: 'Navigation' },
  { label: 'Bills & Exports', path: '/dashboard/bills', icon: FileText, group: 'Navigation' },
  { label: 'Kitchen Display (KDS)', path: '/dashboard/kds', icon: ChefHat, group: 'Navigation' },
  { label: 'Inventory & Recipes', path: '/dashboard/inventory', icon: Package, group: 'Navigation' },
  { label: 'Workspace Settings', path: '/dashboard/settings', icon: Settings, group: 'Navigation' },
  { label: 'More — 18 Cafe Tools', path: '/dashboard/more', icon: Wrench, group: 'Navigation' },
];

export const CommandPalette: React.FC<Partial<CommandPaletteProps>> = ({ open: propOpen, onClose: propOnClose }) => {
  const router = useRouter();
  const { state } = useQuikBite();
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState('');

  const open = propOpen !== undefined ? propOpen : internalOpen;
  const onClose = propOnClose ?? (() => setInternalOpen(false));

  useEffect(() => {
    if (propOpen !== undefined) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setInternalOpen((o) => !o);
      }
    };
    const onCustomOpen = () => setInternalOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('quikbite:open-cmd', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('quikbite:open-cmd', onCustomOpen);
    };
  }, [propOpen]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const navs = NAV_COMMANDS.filter((c) => !q || c.label.toLowerCase().includes(q));
    const orders = state.orders
      .filter(
        (o) =>
          !q ||
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.tableNumber?.toLowerCase().includes(q)
      )
      .slice(0, 4);
    const menu = state.menu
      .filter((m) => !q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q))
      .slice(0, 4);
    const tables = state.tables
      .filter((t) => !q || t.number.toLowerCase().includes(q))
      .slice(0, 4);

    return { navs, orders, menu, tables };
  }, [query, state.orders, state.menu, state.tables]);

  const go = (path: string) => {
    router.push(path);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E7E2D8] dark:border-stone-800">
              <Search className="w-4 h-4 text-stone-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders (#QB-...), tables, menu items, or tools..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-500">
                ESC
              </kbd>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-3">
              {results.navs.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Screens &amp; Tools
                  </div>
                  {results.navs.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.path}
                        onClick={() => go(item.path)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-[#F7F4EF] dark:hover:bg-stone-800 text-left transition-colors"
                      >
                        <Icon className="w-4 h-4 text-[#C86D3B]" />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {results.orders.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Recent Orders
                  </div>
                  {results.orders.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => go('/dashboard/orders')}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm hover:bg-[#F7F4EF] dark:hover:bg-stone-800 text-left"
                    >
                      <span>
                        <strong className="font-semibold">{o.orderNumber}</strong>{' '}
                        <span className="text-xs text-stone-500">
                          • {o.tableNumber || o.channel.replace('_', ' ')} {o.customerName ? `(${o.customerName})` : ''}
                        </span>
                      </span>
                      <span className="text-xs font-bold tabular-nums">{formatINR(o.total)}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.menu.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Menu Items
                  </div>
                  {results.menu.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => go('/dashboard/pos')}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm hover:bg-[#F7F4EF] dark:hover:bg-stone-800 text-left"
                    >
                      <span className="flex items-center gap-2">
                        <Coffee className="w-3.5 h-3.5 text-[#C86D3B]" />
                        <span>{m.name}</span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-stone-500">
                        {formatINR(m.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.tables.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Tables
                  </div>
                  <div className="grid grid-cols-2 gap-1 px-1">
                    {results.tables.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => go('/dashboard/pos')}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs hover:bg-[#F7F4EF] dark:hover:bg-stone-800"
                      >
                        <span className="font-semibold">{t.number}</span>
                        <span className="capitalize text-stone-500">{t.status}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
