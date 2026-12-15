'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChefHat, Clock, Flame, ListChecks, Utensils } from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { OrderStatus } from '../../types/quikbite';
import { elapsedMinutes } from '../../utils/export';

type KdsStageFilter = 'all' | 'pending' | 'in_kitchen' | 'ready' | 'delayed';

export const KdsPage: React.FC = () => {
  const { state, advanceOrderStatus, toggleOrderItemPrepared } = useQuikBite();
  const [stageFilter, setStageFilter] = useState<KdsStageFilter>('all');
  const [viewMode, setViewMode] = useState<'ticket' | 'recipe'>('ticket');
  const [, setTick] = useState(0);

  // Refresh elapsed timers every 15s
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  const kdsOrders = useMemo(
    () =>
      state.orders.filter((o) =>
        ['pending', 'in_kitchen', 'ready'].includes(o.status)
      ),
    [state.orders]
  );

  const counts = useMemo(() => {
    const delayed = kdsOrders.filter((o) => elapsedMinutes(o.createdAt) >= 12 && o.status !== 'ready');
    return {
      active: kdsOrders.length,
      toMake: kdsOrders.filter((o) => o.status === 'pending').length,
      preparing: kdsOrders.filter((o) => o.status === 'in_kitchen').length,
      ready: kdsOrders.filter((o) => o.status === 'ready').length,
      delayed: delayed.length,
    };
  }, [kdsOrders]);

  const visibleOrders = useMemo(() => {
    if (stageFilter === 'all') return kdsOrders;
    if (stageFilter === 'delayed') {
      return kdsOrders.filter((o) => elapsedMinutes(o.createdAt) >= 12 && o.status !== 'ready');
    }
    return kdsOrders.filter((o) => o.status === stageFilter);
  }, [kdsOrders, stageFilter]);

  const nextActionLabel: Partial<Record<OrderStatus, { label: string; next: OrderStatus; cls: string }>> = {
    pending: { label: 'Start Preparing', next: 'in_kitchen', cls: 'bg-blue-600 hover:bg-blue-500 text-white' },
    in_kitchen: { label: 'Mark Ready', next: 'ready', cls: 'bg-emerald-600 hover:bg-emerald-500 text-white' },
    ready: { label: 'Delivered', next: 'completed', cls: 'bg-[#1C1613] dark:bg-[#C86D3B] text-white' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight">Kitchen Display (KDS)</h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/40 dark:text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                LIVE SYNC
              </span>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Tap items as prepared and advance tickets in real time
            </p>
          </div>
        </div>

        {/* Ticket View vs Recipe View Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800">
          <button
            onClick={() => setViewMode('ticket')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
              viewMode === 'ticket'
                ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" /> Ticket View
          </button>
          <button
            onClick={() => setViewMode('recipe')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
              viewMode === 'recipe'
                ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" /> Recipe View
          </button>
        </div>
      </div>

      {/* Queue Counters / Filter Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { id: 'all' as const, label: 'Active', count: counts.active },
          { id: 'pending' as const, label: 'To Make', count: counts.toMake },
          { id: 'in_kitchen' as const, label: 'Preparing', count: counts.preparing },
          { id: 'ready' as const, label: 'Ready', count: counts.ready },
          { id: 'delayed' as const, label: 'Delayed (12m+)', count: counts.delayed },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStageFilter(tab.id)}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              stageFilter === tab.id
                ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white border-transparent shadow-sm'
                : 'bg-white dark:bg-[#191C1F] border-[#E7E2D8] dark:border-stone-800 hover:border-[#C86D3B]/50'
            }`}
          >
            <div className="text-xs opacity-80">{tab.label}</div>
            <div className="text-2xl font-extrabold tabular-nums mt-0.5">{tab.count}</div>
          </button>
        ))}
      </div>

      {/* Tickets Grid */}
      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-12 text-center">
          <ChefHat className="w-10 h-10 text-stone-400 mx-auto mb-2" />
          <div className="font-bold text-sm">All caught up!</div>
          <p className="text-xs text-stone-500 mt-1">No tickets match this kitchen stage.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleOrders.map((ord) => {
            const mins = elapsedMinutes(ord.createdAt);
            const isDelayed = mins >= 12 && ord.status !== 'ready';
            const action = nextActionLabel[ord.status];

            return (
              <div
                key={ord.id}
                className={`rounded-2xl bg-white dark:bg-[#191C1F] border p-5 flex flex-col justify-between gap-4 ${
                  isDelayed
                    ? 'border-rose-400 dark:border-rose-700'
                    : ord.status === 'ready'
                    ? 'border-emerald-400 dark:border-emerald-700'
                    : 'border-[#E7E2D8] dark:border-stone-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#E7E2D8] dark:border-stone-800">
                    <div>
                      <div className="font-extrabold text-base">{ord.orderNumber}</div>
                      <div className="text-xs text-stone-500 capitalize">
                        {ord.tableNumber || ord.channel.replace('_', ' ')}
                      </div>
                    </div>
                    <div
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                        isDelayed
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                          : 'bg-[#F7F4EF] dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      {isDelayed ? <Flame className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {mins}m
                    </div>
                  </div>

                  {/* Items Checklist */}
                  <div className="space-y-2 mt-3">
                    {ord.items.map((it) => {
                      const menuDef = state.menu.find((m) => m.id === it.menuItemId);
                      return (
                        <div
                          key={it.id}
                          onClick={() => toggleOrderItemPrepared(ord.id, it.id)}
                          className={`p-2.5 rounded-xl border cursor-pointer transition-colors ${
                            it.prepared
                              ? 'bg-[#DCFCE7]/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50 opacity-75'
                              : 'bg-[#F7F4EF]/70 dark:bg-[#111315] border-[#E7E2D8] dark:border-stone-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 text-xs">
                            <span className={`font-bold ${it.prepared ? 'line-through' : ''}`}>
                              {it.quantity}x {it.name}
                            </span>
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                it.prepared
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-stone-400'
                              }`}
                            >
                              {it.prepared && <Check className="w-3 h-3" />}
                            </span>
                          </div>
                          {it.variantName && (
                            <div className="text-[11px] text-stone-500 mt-0.5">{it.variantName}</div>
                          )}
                          {it.notes && (
                            <div className="text-[11px] font-semibold text-[#C86D3B] mt-0.5">
                              Note: {it.notes}
                            </div>
                          )}

                          {viewMode === 'recipe' && menuDef?.recipe && menuDef.recipe.length > 0 && (
                            <div className="mt-2 pt-1.5 border-t border-dashed border-stone-300 dark:border-stone-700 text-[11px] text-stone-600 dark:text-stone-400 space-y-0.5">
                              {menuDef.recipe.map((r) => {
                                const ing = state.ingredients.find((i) => i.id === r.ingredientId);
                                if (!ing) return null;
                                return (
                                  <div key={r.ingredientId} className="flex justify-between">
                                    <span>{ing.name}</span>
                                    <span className="font-bold tabular-nums">
                                      {r.qty * it.quantity} {ing.unit}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {action && (
                  <button
                    onClick={() => advanceOrderStatus(ord.id, action.next)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${action.cls}`}
                  >
                    {action.label}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
