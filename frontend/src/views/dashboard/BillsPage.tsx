'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileJson, Printer, Receipt } from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { Order } from '../../types/quikbite';
import { exportToCSV, exportToJSON, formatINR, formatTimeShort } from '../../utils/export';
import { Modal } from '../../components/ui/Modal';

export const BillsPage: React.FC = () => {
  const { state } = useQuikBite();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [activeBill, setActiveBill] = useState<Order | null>(null);
  const [printFormat, setPrintFormat] = useState<'thermal' | 'a4'>('thermal');

  const validOrders = useMemo(
    () => state.orders.filter((o) => o.status !== 'cancelled'),
    [state.orders]
  );

  const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
  const platformFeeTotal = validOrders.reduce((s, o) => s + o.platformFee, 0);
  const realizedIncome = validOrders
    .filter((o) => o.paymentVerified)
    .reduce((s, o) => s + o.total, 0);

  const handleDailyCSV = () => {
    exportToCSV(
      validOrders.map((o) => ({
        BillNo: o.orderNumber,
        Date: selectedDate,
        Channel: o.tableNumber || o.channel,
        Subtotal: o.subtotal,
        Tax: o.tax,
        Discount: o.discount,
        PlatformFee: o.platformFee,
        Total: o.total,
        PaymentMode: o.paymentMode,
        Realized: o.paymentVerified ? 'Yes' : 'Pending',
      })),
      `quikbite-daily-bills-${selectedDate}.csv`
    );
  };

  const handleMonthlyCSV = () => {
    exportToCSV(
      validOrders.map((o) => ({
        Month: selectedMonth,
        BillNo: o.orderNumber,
        Total: o.total,
        Tax: o.tax,
        PaymentMode: o.paymentMode,
      })),
      `quikbite-monthly-bills-${selectedMonth}.csv`
    );
  };

  const handleExportJSON = () => {
    exportToJSON(validOrders, `quikbite-bills-${selectedDate}.json`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Bills &amp; Financial Ledger</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            GST invoices, daily/monthly exports, and thermal/A4 print previews
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs"
          />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs"
          />
          <button
            onClick={handleDailyCSV}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C86D3B]"
          >
            <Download className="w-3.5 h-3.5" /> Daily CSV
          </button>
          <button
            onClick={handleMonthlyCSV}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C86D3B]"
          >
            <Download className="w-3.5 h-3.5" /> Monthly CSV
          </button>
          <button
            onClick={handleExportJSON}
            className="px-3 py-2 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileJson className="w-3.5 h-3.5" /> JSON
          </button>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Orders", value: String(validOrders.length) },
          { label: "Today's Cafe Sales", value: formatINR(totalSales) },
          { label: 'Platform Fee Collected', value: formatINR(platformFeeTotal) },
          { label: 'Same-Day Realized Income', value: formatINR(realizedIncome), highlight: true },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-4"
          >
            <div className="text-xs text-stone-500">{k.label}</div>
            <div
              className={`text-2xl font-extrabold mt-1 tabular-nums ${
                k.highlight ? 'text-[#166534] dark:text-emerald-400' : ''
              }`}
            >
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Bills Table */}
      <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F4EF] dark:bg-[#111315] text-stone-500 border-b border-[#E7E2D8] dark:border-stone-800">
              <tr>
                <th className="py-3 px-4 font-bold">Invoice #</th>
                <th className="py-3 px-4 font-bold">Time</th>
                <th className="py-3 px-4 font-bold">Customer / Table</th>
                <th className="py-3 px-4 font-bold">Payment</th>
                <th className="py-3 px-4 font-bold text-right">Subtotal</th>
                <th className="py-3 px-4 font-bold text-right">GST</th>
                <th className="py-3 px-4 font-bold text-right">Total</th>
                <th className="py-3 px-4 font-bold text-right">Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D8] dark:divide-stone-800">
              {validOrders.map((bill) => (
                <tr
                  key={bill.id}
                  onClick={() => setActiveBill(bill)}
                  className="hover:bg-[#F7F4EF]/60 dark:hover:bg-stone-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 font-bold">{bill.orderNumber}</td>
                  <td className="py-3.5 px-4 text-stone-500">{formatTimeShort(bill.createdAt)}</td>
                  <td className="py-3.5 px-4">
                    {bill.tableNumber || bill.channel.replace('_', ' ')}{' '}
                    {bill.customerName ? `• ${bill.customerName}` : ''}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold">{bill.paymentMode}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    {formatINR(bill.subtotal)}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">{formatINR(bill.tax)}</td>
                  <td className="py-3.5 px-4 text-right font-extrabold tabular-nums">
                    {formatINR(bill.total)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="inline-flex items-center gap-1 text-[#C86D3B] font-semibold hover:underline">
                      <Receipt className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail & Thermal/A4 Print Preview Modal */}
      <Modal
        open={Boolean(activeBill)}
        onClose={() => setActiveBill(null)}
        title={`Invoice ${activeBill?.orderNumber || ''}`}
        subtitle={`${state.settings.cafeName} • GSTIN ${state.settings.gstNumber}`}
        maxWidth="max-w-lg"
      >
        {activeBill && (
          <div className="space-y-4">
            <div className="flex items-center justify-between no-print">
              <div className="inline-flex p-1 rounded-xl bg-[#F7F4EF] dark:bg-[#111315]">
                {(['thermal', 'a4'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setPrintFormat(fmt)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize ${
                      printFormat === fmt
                        ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                        : 'text-stone-500'
                    }`}
                  >
                    {fmt === 'thermal' ? `${state.settings.printerWidth} Thermal` : 'A4 Invoice'}
                  </button>
                ))}
              </div>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-xl bg-[#C86D3B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Invoice
              </button>
            </div>

            <div
              className={`mx-auto rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-[#F7F4EF]/50 dark:bg-[#111315] p-5 text-xs space-y-3 ${
                printFormat === 'thermal' ? 'max-w-[300px] font-mono' : 'w-full'
              }`}
            >
              <div className="text-center border-b border-dashed border-stone-300 dark:border-stone-700 pb-3">
                <div className="font-extrabold text-sm">{state.settings.cafeName}</div>
                <div className="text-stone-500 text-[11px]">{state.settings.address}</div>
                <div className="text-stone-500 text-[11px]">GSTIN: {state.settings.gstNumber}</div>
              </div>

              <div className="flex justify-between text-[11px]">
                <span>Bill: {activeBill.orderNumber}</span>
                <span>{formatTimeShort(activeBill.createdAt)}</span>
              </div>
              <div className="text-[11px] text-stone-500">
                Channel: {activeBill.tableNumber || activeBill.channel.replace('_', ' ')} •{' '}
                {activeBill.paymentMode}
              </div>

              <div className="border-t border-b border-dashed border-stone-300 dark:border-stone-700 py-2 space-y-1.5">
                {activeBill.items.map((it) => (
                  <div key={it.id} className="flex justify-between">
                    <span>
                      {it.quantity}x {it.name}
                    </span>
                    <span className="tabular-nums">{formatINR(it.unitPrice * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(activeBill.subtotal)}</span>
                </div>
                {activeBill.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({activeBill.promoCode})</span>
                    <span className="tabular-nums">-{formatINR(activeBill.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST ({state.settings.gstPercent}%)</span>
                  <span className="tabular-nums">{formatINR(activeBill.tax)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm pt-1 border-t border-dashed border-stone-300 dark:border-stone-700">
                  <span>GRAND TOTAL</span>
                  <span className="tabular-nums">{formatINR(activeBill.total)}</span>
                </div>
              </div>

              <div className="text-center text-[10px] text-stone-500 pt-2">
                Thank you for visiting {state.settings.cafeName}!
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
