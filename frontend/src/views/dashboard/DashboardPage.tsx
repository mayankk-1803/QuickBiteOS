'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowUpRight,
  Clock,
  IndianRupee,
  PlusCircle,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { formatINR, formatTimeShort } from '../../utils/export';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { BrewieCopilot } from '../../components/shell/BrewieCopilot';

const HOURLY_BARS = [
  { hr: '9A', pct: 28 },
  { hr: '10A', pct: 46 },
  { hr: '11A', pct: 68 },
  { hr: '12P', pct: 84 },
  { hr: '1P', pct: 92 },
  { hr: '2P', pct: 62 },
  { hr: '3P', pct: 50 },
  { hr: '4P', pct: 74 },
  { hr: '5P', pct: 88 },
  { hr: '6P', pct: 95 },
  { hr: '7P', pct: 78 },
  { hr: '8P', pct: 54 },
  { hr: '9P', pct: 32 },
];

export const DashboardPage: React.FC = () => {
  const { state } = useQuikBite();
  const router = useRouter();

  const validOrders = state.orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const uniqueCustomers = new Set(
    validOrders.map((o) => o.customerPhone || o.customerName || o.id)
  ).size;
  const recentOrders = state.orders.slice(0, 5);

  const upiTotal = validOrders
    .filter((o) => o.paymentMode === 'UPI')
    .reduce((s, o) => s + o.total, 0);
  const otherTotal = Math.max(0, totalRevenue - upiTotal);
  const upiPct = totalRevenue > 0 ? Math.round((upiTotal / totalRevenue) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {state.settings.cafeName} — Live Workspace
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Real-time counter, kitchen, and inventory pulse
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => router.push('/dashboard/kds')}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold hover:border-[#C86D3B]/60 transition-colors"
          >
            Open Kitchen (KDS)
          </button>
          <button
            onClick={() => router.push('/dashboard/pos')}
            className="px-4 py-2.5 rounded-xl bg-[#C86D3B] text-white text-xs font-semibold hover:bg-[#b55f31] transition-colors inline-flex items-center gap-1.5 shadow-sm"
          >
            <PlusCircle className="w-4 h-4" /> New Order (POS)
          </button>
        </div>
      </div>

      {/* Today's Overview Live Card */}
      <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold">Today&apos;s Overview</h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              9:00 AM – 9:00 PM hourly counter &amp; table activity
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/40 dark:text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            LIVE SYNC
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: 'Total Revenue',
              value: formatINR(totalRevenue),
              icon: IndianRupee,
              accent: 'text-[#166534] dark:text-emerald-400',
            },
            {
              label: 'Total Orders',
              value: String(validOrders.length),
              icon: ShoppingBag,
              accent: 'text-[#C86D3B]',
            },
            {
              label: 'Total Customers',
              value: String(uniqueCustomers),
              icon: Users,
              accent: 'text-[#1C1613] dark:text-[#F5F2EB]',
            },
            {
              label: 'Avg Dine Time',
              value: '24 mins',
              icon: Clock,
              accent: 'text-[#1C1613] dark:text-[#F5F2EB]',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 p-4"
              >
                <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                  <span>{kpi.label}</span>
                  <Icon className="w-4 h-4 text-[#C86D3B]" />
                </div>
                <div className={`text-2xl font-extrabold mt-2 tabular-nums ${kpi.accent}`}>
                  {kpi.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* 9AM - 9PM Hourly Activity Bar */}
        <div className="pt-2">
          <div className="flex items-end justify-between gap-2 h-28">
            {HOURLY_BARS.map((b) => (
              <div key={b.hr} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  style={{ height: `${b.pct}%` }}
                  className="w-full max-w-[28px] rounded-t-lg bg-[#C86D3B]/85 hover:bg-[#C86D3B] transition-colors"
                  title={`${b.hr}: ${b.pct}% peak load`}
                />
                <span className="text-[10px] font-semibold text-stone-500 tabular-nums">
                  {b.hr}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3-Column Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Recent Orders</h3>
            <button
              onClick={() => router.push('/dashboard/orders')}
              className="text-xs font-semibold text-[#C86D3B] inline-flex items-center gap-1 hover:underline"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {recentOrders.map((ord) => (
              <button
                key={ord.id}
                onClick={() => router.push('/dashboard/orders')}
                className="w-full text-left p-3 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 hover:border-[#C86D3B]/50 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">{ord.orderNumber}</span>
                    <span className="text-[11px] text-stone-500 truncate">
                      {ord.tableNumber || ord.channel.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    {ord.items.length} item(s) • {formatTimeShort(ord.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <StatusBadge status={ord.status} />
                  <span className="text-xs font-extrabold tabular-nums">{formatINR(ord.total)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Revenue Insight & Recent Activity */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Revenue Insight</h3>
              <TrendingUp className="w-4 h-4 text-[#166534] dark:text-emerald-400" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-stone-500">UPI Share ({upiPct}%)</span>
                <span className="font-bold tabular-nums">{formatINR(upiTotal)}</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F7F4EF] dark:bg-stone-800 overflow-hidden">
                <div
                  style={{ width: `${upiPct}%` }}
                  className="h-full bg-[#C86D3B] rounded-full"
                />
              </div>
              <div className="flex justify-between text-xs pt-1">
                <span className="text-stone-500">Card / Cash / Pay Later</span>
                <span className="font-bold tabular-nums">{formatINR(otherTotal)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold">Recent Activity</h3>
              <Activity className="w-4 h-4 text-[#C86D3B]" />
            </div>
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {state.activities.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="text-xs p-2.5 rounded-xl bg-[#F7F4EF]/60 dark:bg-[#111315] border border-[#E7E2D8]/70 dark:border-stone-800"
                >
                  <div className="font-medium leading-snug">{act.message}</div>
                  <div className="text-[10px] text-stone-500 mt-1">
                    {formatTimeShort(act.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Embedded BREWIE Card */}
        <div className="lg:col-span-3">
          <BrewieCopilot variant="card" />
        </div>
      </div>
    </div>
  );
};
