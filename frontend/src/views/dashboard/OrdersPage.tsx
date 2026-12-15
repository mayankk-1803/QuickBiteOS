'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FlaskConical,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuikBite } from '../../store/QuikBiteContext';
import { Order, OrderStatus } from '../../types/quikbite';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { exportToCSV, formatINR, formatTimeShort } from '../../utils/export';

const STATUS_FILTERS: { id: 'all' | OrderStatus; label: string }[] = [
  { id: 'all', label: 'All Orders' },
  { id: 'upi_queue', label: 'UPI Queue' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_kitchen', label: 'In Kitchen' },
  { id: 'ready', label: 'Ready to Serve' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export const OrdersPage: React.FC = () => {
  const { state, advanceOrderStatus, verifyUpiPayment, settleBill, createOrder } = useQuikBite();
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder: Order | undefined = state.orders.find((o) => o.id === selectedOrderId);

  const counts = useMemo(() => {
    return {
      active: state.orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length,
      pending: state.orders.filter((o) => o.status === 'pending' || o.status === 'upi_queue').length,
      kitchen: state.orders.filter((o) => o.status === 'in_kitchen').length,
      completed: state.orders.filter((o) => o.status === 'completed').length,
    };
  }, [state.orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((o) => {
      const statusOk = filter === 'all' || o.status === filter;
      const qOk =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.tableNumber?.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [state.orders, filter, search]);

  const handleCreateTestOrder = () => {
    const sampleItem = state.menu[0];
    if (!sampleItem) return;
    createOrder({
      channel: 'table',
      tableNumber: 'Table 04',
      payAt: 'first',
      paymentMode: 'UPI',
      customerName: 'Demo Guest',
      items: [
        {
          id: `test-${Date.now()}`,
          menuItemId: sampleItem.id,
          name: sampleItem.name,
          quantity: 1,
          unitPrice: sampleItem.price,
        },
      ],
    });
  };

  const handleExportCSV = () => {
    exportToCSV(
      filteredOrders.map((o) => ({
        OrderNumber: o.orderNumber,
        Channel: o.tableNumber || o.channel,
        Status: o.status,
        PaymentMode: o.paymentMode,
        Verified: o.paymentVerified ? 'Yes' : 'No',
        TotalINR: o.total,
        Customer: o.customerName || 'Walk-in',
        CreatedAt: o.createdAt,
      })),
      `quikbite-orders-${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Orders &amp; UPI Queue</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Verify UPI payments, track kitchen progress, and settle table tabs
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleCreateTestOrder}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C86D3B]"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#C86D3B]" /> Create Test Order
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Orders', value: counts.active },
          { label: 'Pending / UPI Queue', value: counts.pending },
          { label: 'In Kitchen', value: counts.kitchen },
          { label: 'Completed Today', value: counts.completed },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-4"
          >
            <div className="text-xs text-stone-500">{k.label}</div>
            <div className="text-2xl font-extrabold mt-1 tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((sf) => (
            <button
              key={sf.id}
              onClick={() => setFilter(sf.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filter === sf.id
                  ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                  : 'bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, table, guest..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F4EF] dark:bg-[#111315] text-stone-500 border-b border-[#E7E2D8] dark:border-stone-800">
              <tr>
                <th className="py-3 px-4 font-bold">Order</th>
                <th className="py-3 px-4 font-bold">Channel / Table</th>
                <th className="py-3 px-4 font-bold">Items</th>
                <th className="py-3 px-4 font-bold">Payment</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D8] dark:divide-stone-800">
              {filteredOrders.map((ord) => (
                <tr
                  key={ord.id}
                  onClick={() => setSelectedOrderId(ord.id)}
                  className="hover:bg-[#F7F4EF]/60 dark:hover:bg-stone-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-bold">{ord.orderNumber}</div>
                    <div className="text-[11px] text-stone-500">
                      {formatTimeShort(ord.createdAt)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold capitalize">
                      {ord.tableNumber || ord.channel.replace('_', ' ')}
                    </div>
                    {ord.customerName && (
                      <div className="text-[11px] text-stone-500">{ord.customerName}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate">
                    {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold">{ord.paymentMode}</span>
                    {!ord.paymentVerified && (
                      <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                        Unverified
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={ord.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right font-extrabold tabular-nums">
                    {formatINR(ord.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Slide-Over Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrderId(null)}
              className="fixed inset-0 bg-black/40"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 w-full max-w-md bg-white dark:bg-[#191C1F] h-full shadow-2xl border-l border-[#E7E2D8] dark:border-stone-800 p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between border-b border-[#E7E2D8] dark:border-stone-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-extrabold">{selectedOrder.orderNumber}</h3>
                      <StatusBadge status={selectedOrder.status} />
                    </div>
                    <p className="text-xs text-stone-500 mt-1">
                      {selectedOrder.tableNumber || selectedOrder.channel.replace('_', ' ')} •{' '}
                      {formatTimeShort(selectedOrder.createdAt)}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedOrderId(null)}
                    className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Payment Verification / Settlement */}
                <div className="rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Payment: {selectedOrder.paymentMode}</span>
                    <span
                      className={`font-bold ${
                        selectedOrder.paymentVerified ? 'text-[#166534] dark:text-emerald-400' : 'text-amber-600'
                      }`}
                    >
                      {selectedOrder.paymentVerified ? 'Verified ✓' : 'Pending Verification'}
                    </span>
                  </div>

                  {!selectedOrder.paymentVerified && selectedOrder.paymentMode === 'UPI' && (
                    <button
                      onClick={() => verifyUpiPayment(selectedOrder.id)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 inline-flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Verify UPI Payment &amp; Send to Kitchen
                    </button>
                  )}

                  {!selectedOrder.paymentVerified && selectedOrder.paymentMode === 'Pay Later' && (
                    <div className="grid grid-cols-3 gap-2">
                      {(['UPI', 'Cash', 'Card'] as const).map((m) => (
                        <button
                          key={m}
                          onClick={() => settleBill(selectedOrder.id, m)}
                          className="py-2 rounded-lg bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-semibold"
                        >
                          Settle {m}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Items */}
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Order Items
                  </div>
                  {selectedOrder.items.map((it) => (
                    <div
                      key={it.id}
                      className="flex justify-between text-xs p-2.5 rounded-xl bg-[#F7F4EF]/60 dark:bg-[#111315]"
                    >
                      <div>
                        <div className="font-bold">
                          {it.quantity}x {it.name}
                        </div>
                        {it.variantName && <div className="text-stone-500">{it.variantName}</div>}
                        {it.notes && <div className="text-[#C86D3B] italic">Note: {it.notes}</div>}
                      </div>
                      <span className="font-bold tabular-nums">
                        {formatINR(it.unitPrice * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Summary */}
                <div className="space-y-1 text-xs pt-3 border-t border-[#E7E2D8] dark:border-stone-800">
                  <div className="flex justify-between text-stone-500">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>GST</span>
                    <span className="tabular-nums">{formatINR(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-sm pt-1">
                    <span>Total</span>
                    <span className="tabular-nums">{formatINR(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Stage Transitions */}
              <div className="pt-4 border-t border-[#E7E2D8] dark:border-stone-800 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {selectedOrder.status === 'pending' && (
                    <button
                      onClick={() => advanceOrderStatus(selectedOrder.id, 'in_kitchen')}
                      className="col-span-2 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
                    >
                      Start Preparing (KDS)
                    </button>
                  )}
                  {selectedOrder.status === 'in_kitchen' && (
                    <button
                      onClick={() => advanceOrderStatus(selectedOrder.id, 'ready')}
                      className="col-span-2 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      Mark Ready to Serve
                    </button>
                  )}
                  {selectedOrder.status === 'ready' && (
                    <button
                      onClick={() => advanceOrderStatus(selectedOrder.id, 'completed')}
                      className="col-span-2 py-2.5 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-bold"
                    >
                      Mark Completed / Served
                    </button>
                  )}
                  <button
                    onClick={() => window.print()}
                    className="py-2.5 rounded-xl border border-[#E7E2D8] dark:border-stone-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print KOT
                  </button>
                  {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'completed' && (
                    <button
                      onClick={() => advanceOrderStatus(selectedOrder.id, 'cancelled')}
                      className="py-2.5 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
