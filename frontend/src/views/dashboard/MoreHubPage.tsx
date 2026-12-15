'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  CalendarClock,
  FileText,
  HelpCircle,
  Info,
  KeyRound,
  MessageCircle,
  MonitorPlay,
  Nfc,
  Percent,
  QrCode,
  Search,
  ShieldCheck,
  Star,
  ThumbsUp,
  UserCheck,
  Users,
  UtensilsCrossed,
  Video,
  Wallet,
} from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { ActiveToolModalId, ToolModals } from '../../components/tools/ToolModals';

interface ToolDef {
  id: string;
  title: string;
  desc: string;
  category:
    | 'Daily Operations'
    | 'Menu & Billing'
    | 'People & Access'
    | 'Growth & Marketing'
    | 'Finance & Account'
    | 'Help & System';
  icon: React.ElementType;
  route?: string;
  modalId?: ActiveToolModalId;
}

const ALL_TOOLS: ToolDef[] = [
  {
    id: 'qr-ordering',
    title: 'QR Ordering',
    desc: 'Table QR standees & instant QR lock controls',
    category: 'Daily Operations',
    icon: QrCode,
    modalId: 'qr-ordering',
  },
  {
    id: 'reservations',
    title: 'Table Reservations',
    desc: 'Bookings, party sizes & reserved QR locks',
    category: 'Daily Operations',
    icon: CalendarClock,
    modalId: 'reservations',
  },
  {
    id: 'menu-setup',
    title: 'Menu Setup',
    desc: 'Add, edit, or mark dishes out of stock',
    category: 'Menu & Billing',
    icon: UtensilsCrossed,
    modalId: 'menu-setup',
  },
  {
    id: 'menu-showcase',
    title: 'Menu Showcase',
    desc: 'Full-screen Digital TV Display & Printable Menu',
    category: 'Menu & Billing',
    icon: MonitorPlay,
    modalId: 'menu-showcase',
  },
  {
    id: 'bill-history',
    title: 'Bill History',
    desc: 'GST invoices, CSV & JSON financial exports',
    category: 'Menu & Billing',
    icon: FileText,
    route: '/dashboard/bills',
  },
  {
    id: 'staff',
    title: 'Staff & Team',
    desc: 'Owner, Manager, Cashier & Chef 4-digit PINs',
    category: 'People & Access',
    icon: Users,
    modalId: 'staff',
  },
  {
    id: 'customers-crm',
    title: 'Customers & CRM',
    desc: 'Guest visit history, total spend & loyalty points',
    category: 'People & Access',
    icon: UserCheck,
    modalId: 'customers-crm',
  },
  {
    id: 'customer-security',
    title: 'Customer Security',
    desc: 'GPS geofencing radius & blocked guests',
    category: 'People & Access',
    icon: ShieldCheck,
    modalId: 'customer-security',
  },
  {
    id: 'change-password',
    title: 'Change Password',
    desc: 'Update owner credentials & security policy',
    category: 'People & Access',
    icon: KeyRound,
    modalId: 'change-password',
  },
  {
    id: 'social-nfc',
    title: 'Social NFC',
    desc: 'Digital NFC tap card & bio link configurator',
    category: 'Growth & Marketing',
    icon: Nfc,
    modalId: 'social-nfc',
  },
  {
    id: 'coupons',
    title: 'Coupons & Offers',
    desc: 'Create % or flat discount codes for POS',
    category: 'Growth & Marketing',
    icon: Percent,
    modalId: 'coupons',
  },
  {
    id: 'google-reviews',
    title: 'Google Reviews',
    desc: 'Shareable 5-star Google Review link',
    category: 'Growth & Marketing',
    icon: Star,
    modalId: 'google-reviews',
  },
  {
    id: 'trust-reviews',
    title: 'Trust & Reviews',
    desc: 'Verified dine-in guest ratings & feedback',
    category: 'Growth & Marketing',
    icon: ThumbsUp,
    modalId: 'trust-reviews',
  },
  {
    id: 'wallet',
    title: 'QuikBite Wallet',
    desc: 'Prepaid balance, simulated top-up & ledger',
    category: 'Finance & Account',
    icon: Wallet,
    modalId: 'wallet',
  },
  {
    id: 'whatsapp-support',
    title: 'Help & WhatsApp Support',
    desc: '24/7 hospitality operations desk',
    category: 'Help & System',
    icon: MessageCircle,
    modalId: 'whatsapp-support',
  },
  {
    id: 'video-guide',
    title: 'Video Setup Guide',
    desc: '3-minute POS, KDS & inventory walkthrough',
    category: 'Help & System',
    icon: Video,
    modalId: 'video-guide',
  },
  {
    id: 'system-status',
    title: 'System Status',
    desc: 'Local-first storage & audio engine health',
    category: 'Help & System',
    icon: Activity,
    modalId: 'system-status',
  },
  {
    id: 'about-license',
    title: 'About & License',
    desc: 'QuikBite OS v1.0 & demo data reset',
    category: 'Help & System',
    icon: Info,
    modalId: 'about-license',
  },
];

const CATEGORIES = [
  'All',
  'Favorites',
  'Daily Operations',
  'Menu & Billing',
  'People & Access',
  'Growth & Marketing',
  'Finance & Account',
  'Help & System',
] as const;

const SUGGESTION_CHIPS = ['QR Ordering', 'Coupons', 'Staff', 'Menu Showcase', 'Wallet'];

export const MoreHubPage: React.FC = () => {
  const { state, recordToolUse, toggleFavoriteTool } = useQuikBite();
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [activeModal, setActiveModal] = useState<ActiveToolModalId>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openTool = (tool: ToolDef) => {
    recordToolUse(tool.id);
    if (tool.route) {
      router.push(tool.route);
    } else if (tool.modalId) {
      setActiveModal(tool.modalId);
    }
  };

  const recentToolObjects = useMemo(
    () =>
      state.recentTools
        .map((id) => ALL_TOOLS.find((t) => t.id === id))
        .filter((t): t is ToolDef => Boolean(t)),
    [state.recentTools]
  );

  const quickActions = ALL_TOOLS.slice(0, 6);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_TOOLS.filter((t) => {
      const catOk =
        category === 'All'
          ? true
          : category === 'Favorites'
          ? state.favoriteTools.includes(t.id)
          : t.category === category;
      const qOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, search, state.favoriteTools]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Tools &amp; Management Hub</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            All 18 operational, marketing, and security tools in one place
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tools (Ctrl+K)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs focus:outline-none focus:border-[#C86D3B]"
          />
        </div>
      </div>

      {/* Suggestion Chips & Recently Used */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mr-1">
          Try:
        </span>
        {SUGGESTION_CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => setSearch(chip)}
            className="px-2.5 py-1 rounded-full bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-[11px] font-semibold hover:border-[#C86D3B]"
          >
            {chip}
          </button>
        ))}
      </div>

      {recentToolObjects.length > 0 && !search && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
            Recently Used
          </div>
          <div className="flex flex-wrap gap-2">
            {recentToolObjects.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => openTool(t)}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold hover:border-[#C86D3B]"
                >
                  <Icon className="w-3.5 h-3.5 text-[#C86D3B]" />
                  {t.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 6 Quick Actions */}
      {!search && category === 'All' && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
            Quick Actions
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickActions.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => openTool(t)}
                  className="p-3.5 rounded-2xl bg-[#1C1613] dark:bg-[#191C1F] text-[#F5F2EB] border border-stone-800 hover:border-[#C86D3B] text-left transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#C86D3B] mb-2" />
                  <div className="text-xs font-bold">{t.title}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              category === cat
                ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                : 'bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-stone-600 dark:text-stone-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* All 18 Tools Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTools.map((tool) => {
          const Icon = tool.icon;
          const isFav = state.favoriteTools.includes(tool.id);
          return (
            <div
              key={tool.id}
              onClick={() => openTool(tool)}
              className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5 hover:border-[#C86D3B] transition-colors cursor-pointer flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] text-[#C86D3B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm">{tool.title}</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    {tool.desc}
                  </div>
                  <span className="inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F4EF] dark:bg-stone-800 text-stone-500">
                    {tool.category}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavoriteTool(tool.id);
                }}
                title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
                className="p-1.5 rounded-lg hover:bg-[#F7F4EF] dark:hover:bg-stone-800 text-stone-400"
              >
                <Star
                  className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`}
                />
              </button>
            </div>
          );
        })}
      </div>

      <ToolModals activeTool={activeModal} onClose={() => setActiveModal(null)} />
    </div>
  );
};
