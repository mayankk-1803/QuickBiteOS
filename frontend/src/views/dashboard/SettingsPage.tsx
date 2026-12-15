'use client';

import React, { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  CreditCard,
  KeyRound,
  Printer,
  QrCode,
  Search,
  ShieldCheck,
  Truck,
  Users,
  UtensilsCrossed,
  Volume2,
  Wallet,
} from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { playChime } from '../../utils/audio';
import { ActiveToolModalId, ToolModals } from '../../components/tools/ToolModals';
import { formatINR } from '../../utils/export';

type SettingsCategory =
  | 'All Settings'
  | 'Business Profile'
  | 'Ordering & Billing'
  | 'Menu & Products'
  | 'Team & Permissions'
  | 'Notifications & Security'
  | 'Account & Subscription';

const CATEGORIES: SettingsCategory[] = [
  'All Settings',
  'Business Profile',
  'Ordering & Billing',
  'Menu & Products',
  'Team & Permissions',
  'Notifications & Security',
  'Account & Subscription',
];

export const SettingsPage: React.FC = () => {
  const { state, updateSettings } = useQuikBite();
  const [category, setCategory] = useState<SettingsCategory>('All Settings');
  const [search, setSearch] = useState('');
  const [activeTool, setActiveTool] = useState<ActiveToolModalId>(null);

  const showSection = (cat: SettingsCategory, keywords: string) => {
    const catOk = category === 'All Settings' || category === cat;
    const q = search.trim().toLowerCase();
    const qOk = !q || keywords.toLowerCase().includes(q) || cat.toLowerCase().includes(q);
    return catOk && qOk;
  };

  const quickCards = useMemo(
    () => [
      {
        id: 'menu-setup' as const,
        cat: 'Menu & Products' as const,
        title: 'Menu Setup & Variants',
        desc: `${state.menu.length} items configured with sizes & add-ons`,
        icon: UtensilsCrossed,
      },
      {
        id: 'staff' as const,
        cat: 'Team & Permissions' as const,
        title: 'Staff & Team Members',
        desc: `${state.staff.length} team PINs (Owner, Manager, Cashier, Chef)`,
        icon: Users,
      },
      {
        id: 'customer-security' as const,
        cat: 'Notifications & Security' as const,
        title: 'Customer Security & Geofence',
        desc: `GPS radius ${state.settings.geofenceRadiusMeters}m • Blocked users list`,
        icon: ShieldCheck,
      },
      {
        id: 'change-password' as const,
        cat: 'Account & Subscription' as const,
        title: 'Password & Credentials',
        desc: 'Update owner login & cashier PIN policy',
        icon: KeyRound,
      },
      {
        id: 'wallet' as const,
        cat: 'Account & Subscription' as const,
        title: 'QuikBite Prepaid Wallet',
        desc: `Balance: ${formatINR(state.walletBalance)} • Instant top-up`,
        icon: Wallet,
      },
    ],
    [state.menu.length, state.staff.length, state.settings.geofenceRadiusMeters, state.walletBalance]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Workspace Settings</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Configure cafe profile, UPI billing, audio chimes, printers, and security
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search settings..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs focus:outline-none focus:border-[#C86D3B]"
          />
        </div>
      </div>

      {/* Category Tabs */}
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

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Business Profile & Branding */}
        {showSection('Business Profile', 'business profile branding cafe name address gst') && (
          <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center gap-2.5 font-bold text-sm">
              <Building2 className="w-4 h-4 text-[#C86D3B]" />
              Business Profile &amp; Discover Preview
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-stone-500 block mb-1">Cafe Name</label>
                <input
                  type="text"
                  value={state.settings.cafeName}
                  onChange={(e) => updateSettings({ cafeName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-500 block mb-1">City</label>
                <input
                  type="text"
                  value={state.settings.city}
                  onChange={(e) => updateSettings({ city: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-stone-500 block mb-1">Address</label>
                <input
                  type="text"
                  value={state.settings.address}
                  onChange={(e) => updateSettings({ address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-500 block mb-1">GSTIN</label>
                <input
                  type="text"
                  value={state.settings.gstNumber}
                  onChange={(e) => updateSettings({ gstNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-500 block mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={state.settings.phone}
                  onChange={(e) => updateSettings({ phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                />
              </div>
            </div>
          </div>
        )}

        {/* UPI & Payments */}
        {showSection('Ordering & Billing', 'upi payments qr tax gst service charge pay first') && (
          <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center gap-2.5 font-bold text-sm">
              <CreditCard className="w-4 h-4 text-[#C86D3B]" />
              UPI &amp; Payments
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-stone-500 block mb-1">Merchant UPI ID</label>
                <input
                  type="text"
                  value={state.settings.upiId}
                  onChange={(e) => updateSettings({ upiId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-500 block mb-1">GST (%)</label>
                <input
                  type="number"
                  value={state.settings.gstPercent}
                  onChange={(e) => updateSettings({ gstPercent: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-500 block mb-1">Default Pay Flow</label>
                <select
                  value={state.settings.defaultPayFlow}
                  onChange={(e) =>
                    updateSettings({ defaultPayFlow: e.target.value as 'first' | 'last' })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
                >
                  <option value="first">Pay First (Counter)</option>
                  <option value="last">Pay at the End (Table)</option>
                </select>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] flex items-center gap-3 text-xs">
              <QrCode className="w-9 h-9 text-[#1C1613] dark:text-[#F5F2EB] shrink-0" />
              <div>
                <div className="font-bold">Live UPI QR Preview</div>
                <div className="text-stone-500">{state.settings.upiId}</div>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Sound & Audio Feedback */}
        {showSection('Notifications & Security', 'sound audio chime feedback volume notification') && (
          <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 font-bold text-sm">
                <Volume2 className="w-4 h-4 text-[#C86D3B]" />
                Sound &amp; Audio Feedback
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.settings.audioEnabled}
                  onChange={(e) => updateSettings({ audioEnabled: e.target.checked })}
                  className="accent-[#C86D3B]"
                />
                Enabled
              </label>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-stone-500">Master Chime Volume</span>
                  <span className="font-bold tabular-nums">
                    {Math.round(state.settings.audioVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={state.settings.audioVolume}
                  onChange={(e) => updateSettings({ audioVolume: Number(e.target.value) })}
                  className="w-full accent-[#C86D3B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => playChime('new_order', state.settings.audioVolume)}
                  className="py-2 px-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 font-semibold hover:border-[#C86D3B]"
                >
                  ▶ New Order
                </button>
                <button
                  type="button"
                  onClick={() => playChime('kds_ready', state.settings.audioVolume)}
                  className="py-2 px-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 font-semibold hover:border-[#C86D3B]"
                >
                  ▶ KDS Ready
                </button>
                <button
                  type="button"
                  onClick={() => playChime('payment', state.settings.audioVolume)}
                  className="py-2 px-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 font-semibold hover:border-[#C86D3B]"
                >
                  ▶ UPI Paid
                </button>
              </div>

              <div className="space-y-1.5 pt-1">
                {[
                  { key: 'audioOnNewOrder' as const, label: 'Play chime on new POS / QR order' },
                  { key: 'audioOnKdsReady' as const, label: 'Play chime when KDS marks Ready' },
                  { key: 'audioOnPayment' as const, label: 'Play chime on UPI verification' },
                ].map((ev) => (
                  <label key={ev.key} className="flex items-center justify-between cursor-pointer">
                    <span className="text-stone-600 dark:text-stone-300">{ev.label}</span>
                    <input
                      type="checkbox"
                      checked={state.settings[ev.key]}
                      onChange={(e) => updateSettings({ [ev.key]: e.target.checked })}
                      className="accent-[#C86D3B]"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Printers & Delivery Setup */}
        {showSection('Ordering & Billing', 'printers hardware thermal 58mm 80mm delivery fee packing') && (
          <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-6 space-y-5">
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Printer className="w-4 h-4 text-[#C86D3B]" />
                Printers &amp; Hardware
              </div>
              <div className="flex items-center justify-between">
                <span>Thermal Paper Width</span>
                <div className="flex gap-1.5">
                  {(['58mm', '80mm'] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => updateSettings({ printerWidth: w })}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        state.settings.printerWidth === w
                          ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                          : 'bg-[#F7F4EF] dark:bg-[#111315]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Auto-print KOT on Order Place</span>
                <input
                  type="checkbox"
                  checked={state.settings.autoPrintKOT}
                  onChange={(e) => updateSettings({ autoPrintKOT: e.target.checked })}
                  className="accent-[#C86D3B]"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-[#E7E2D8] dark:border-stone-800 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Truck className="w-4 h-4 text-[#C86D3B]" />
                Delivery Setup
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-stone-500 block mb-1">Delivery Fee ₹</label>
                  <input
                    type="number"
                    value={state.settings.deliveryFee}
                    onChange={(e) => updateSettings({ deliveryFee: Number(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-stone-500 block mb-1">Min Order ₹</label>
                  <input
                    type="number"
                    value={state.settings.minDeliveryOrder}
                    onChange={(e) =>
                      updateSettings({ minDeliveryOrder: Number(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-stone-500 block mb-1">Packing ₹</label>
                  <input
                    type="number"
                    value={state.settings.packingCharge}
                    onChange={(e) => updateSettings({ packingCharge: Number(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sub-Views / Quick Drawer Launchers */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickCards
          .filter((c) => showSection(c.cat, `${c.title} ${c.desc}`))
          .map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => setActiveTool(card.id)}
                className="text-left rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5 hover:border-[#C86D3B] transition-colors flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] text-[#C86D3B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm">{card.title}</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">{card.desc}</div>
                </div>
              </button>
            );
          })}
      </div>

      <ToolModals activeTool={activeTool} onClose={() => setActiveTool(null)} />
    </div>
  );
};
